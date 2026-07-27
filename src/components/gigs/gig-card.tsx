'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Calendar,
  DollarSign,
  MapPin,
  Building2,
  Users,
  Eye,
  Sparkles,
  Zap,
  CheckCircle,
  Crown,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Share2,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types
export interface Gig {
  id: string;
  title: string;
  slug: string;
  company: string;
  companySlug: string;
  companyLogo?: string;
  description: string;
  location: string;
  isRemote: boolean;
  payment: string;
  paymentMin?: number;
  paymentMax?: number;
  paymentCurrency?: string;
  paymentType?: 'hourly' | 'fixed' | 'per-project' | 'per-task';
  duration?: string;
  category: string[];
  postedTime: string;
  postedAt: string;
  views: number;
  applications: number;
  isFeatured: boolean;
  isUrgent: boolean;
  isNew: boolean;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  projectType?: string;
  requirements?: string[];
  expiresAt?: string;
  companyVerified?: boolean;
  [key: string]: any;
}

export interface GigCardProps {
  gig: Gig;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'featured';
  viewMode?: 'grid' | 'list';
  showActions?: boolean;
  showStats?: boolean;
  showDescription?: boolean;
  onSave?: (gigId: string) => void;
  onShare?: (gigId: string) => void;
  isSaved?: boolean;
  loading?: boolean;
  index?: number;
}

export const GigCard = ({
  gig,
  className,
  variant = 'default',
  viewMode = 'grid',
  showActions = true,
  showStats = true,
  showDescription = true,
  onSave,
  onShare,
  isSaved = false,
  loading = false,
  index = 0,
}: GigCardProps) => {
  // ✅ FIXED: Use individual toast methods
  const { addSuccess } = useToast();
  const [isHovered, setIsHovered] = useState(false);
  const [isSavedState, setIsSavedState] = useState(isSaved);
  const [isCopied, setIsCopied] = useState(false);

  // Get initials for logo placeholder
  const getInitials = (name: string) => {
    return (name || 'Company')
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get gradient color based on index for logo background
  const getLogoColor = (index: number) => {
    const colors = [
      'from-blue-500/30 to-indigo-600/20 border-blue-500/30 text-blue-300',
      'from-emerald-500/30 to-teal-600/20 border-emerald-500/30 text-emerald-300',
      'from-purple-500/30 to-pink-600/20 border-purple-500/30 text-purple-300',
      'from-amber-500/30 to-orange-600/20 border-amber-500/30 text-amber-300',
      'from-rose-500/30 to-red-600/20 border-rose-500/30 text-rose-300',
      'from-cyan-500/30 to-blue-600/20 border-cyan-500/30 text-cyan-300',
    ];
    return colors[index % colors.length];
  };

  // Handle save toggle
  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !isSavedState;
    setIsSavedState(newState);
    onSave?.(gig.id);
    addSuccess(newState ? 'Gig saved successfully' : 'Gig removed from saved');
  };

  // Handle share
  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare?.(gig.id);
    if (navigator.share) {
      navigator.share({
        title: gig.title,
        text: `Check out this gig: ${gig.title} at ${gig.company}`,
        url: `${window.location.origin}/gigs/${gig.slug}`,
      }).catch(() => { });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/gigs/${gig.slug}`);
      setIsCopied(true);
      addSuccess('Link copied to clipboard');
      setTimeout(() => setIsCopied(false), 3000);
    }
  };

  // Format payment
  const formatPayment = () => {
    if (gig.payment) return gig.payment;
    if (gig.paymentMin && gig.paymentMax) {
      return `${gig.paymentCurrency || '$'}${gig.paymentMin.toLocaleString()} - ${gig.paymentMax.toLocaleString()}`;
    }
    return 'Competitive';
  };

  // Get payment type label
  const getPaymentTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'hourly': '/hr',
      'fixed': ' fixed',
      'per-project': '/project',
      'per-task': '/task',
    };
    return labels[type || ''] || '';
  };

  // Get experience label
  const getExperienceLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead',
      'director': 'Director',
    };
    return labels[level || ''] || level;
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4">
        <div className="flex items-start gap-4">
          <Skeleton className="h-14 w-14 rounded-2xl bg-white/10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4 bg-white/10 rounded-lg" />
            <Skeleton className="h-4 w-1/2 bg-white/10 rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-12 w-full bg-white/10 rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-full" />
        </div>
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <Link href={`/gigs/${gig.slug}`} className="block group">
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10 hover:border-primary/40 transition-all duration-300 shadow-lg">
          <div className={cn(
            'w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center text-sm font-bold border shadow-inner flex-shrink-0',
            getLogoColor(index)
          )}>
            {gig.companyLogo ? (
              <img src={gig.companyLogo} alt={gig.company} className="w-9 h-9 rounded-xl object-cover" />
            ) : (
              getInitials(gig.company)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                {gig.title}
              </span>
              {gig.isNew && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" />
                  New
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1 truncate">
                <Building2 className="h-3 w-3 text-primary/70" />
                {gig.company}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="text-primary font-medium">
                {formatPayment()}
              </span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 group-hover:border-primary/30 transition-all">
            <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </Link>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Link href={`/gigs/${gig.slug}`} className="block group">
        <div className="p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className={cn(
              'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-base font-bold border shadow-inner flex-shrink-0',
              getLogoColor(index)
            )}>
              {gig.companyLogo ? (
                <img src={gig.companyLogo} alt={gig.company} className="w-10 h-10 rounded-xl object-cover" />
              ) : (
                getInitials(gig.company)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                  {gig.title}
                </h4>
                {gig.isFeatured && (
                  <Sparkles className="h-4 w-4 text-primary flex-shrink-0 animate-pulse" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1.5">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-primary/70" />
                  {gig.company}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/20" />
                <span className="font-semibold text-primary">
                  {formatPayment()}
                </span>
                {gig.isUrgent && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30 flex items-center gap-1 animate-pulse">
                    <Zap className="h-2.5 w-2.5" />
                    Urgent
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Featured variant
  if (variant === 'featured') {
    return (
      <Link href={`/gigs/${gig.slug}`} className="block group">
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-primary/10 via-white/5 to-purple-600/10 backdrop-blur-2xl border border-primary/30 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          {gig.isFeatured && (
            <div className="absolute top-4 right-4 z-10">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-primary to-purple-600 text-white text-xs font-bold shadow-lg shadow-primary/25 flex items-center gap-1.5 border border-white/20">
                <Crown className="h-3.5 w-3.5" />
                Featured Opportunity
              </span>
            </div>
          )}

          <div className="flex items-start gap-5 relative z-10">
            <div className={cn(
              'w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br flex items-center justify-center text-2xl font-bold border shadow-xl flex-shrink-0',
              getLogoColor(index)
            )}>
              {gig.companyLogo ? (
                <img src={gig.companyLogo} alt={gig.company} className="w-14 h-14 md:w-18 md:h-18 rounded-2xl object-cover" />
              ) : (
                getInitials(gig.company)
              )}
            </div>

            <div className="flex-1 min-w-0 pr-12 md:pr-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-xl md:text-2xl font-bold font-heading text-foreground group-hover:text-primary transition-colors">
                  {gig.title}
                </h3>
                {gig.isNew && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    New
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1.5 font-medium">
                <span className="text-foreground font-semibold">{gig.company}</span>
                {gig.companyVerified && (
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                )}
              </div>

              {showDescription && gig.description && (
                <p className="text-sm text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                  {gig.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/10 text-sm">
                <div className="flex items-center gap-1.5 font-mono font-bold text-primary text-base">
                  <DollarSign className="h-4 w-4" />
                  {formatPayment()}
                  <span className="text-xs font-normal text-muted-foreground">{getPaymentTypeLabel(gig.paymentType)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary/70" />
                  {gig.duration || 'Flexible duration'}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary/70" />
                  {gig.isRemote ? 'Remote' : gig.location}
                </div>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/10 relative z-10">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {gig.views} views</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {gig.applications} applied</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                  aria-label="Save gig"
                >
                  {isSavedState ? (
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
                <Link href={`/gigs/${gig.slug}`}>
                  <Button className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-11 px-6">
                    Apply Now
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </Link>
    );
  }

  // Default variant (Grid or List view)
  return (
    <Link href={`/gigs/${gig.slug}`} className="block group h-full">
      <div
        className={cn(
          'p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
          'hover:bg-white/10 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10',
          'transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden',
          viewMode === 'list' && 'md:flex-row md:items-center gap-6',
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top Glow Accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="space-y-4 flex-1">
          {/* Header: Logo, Title & Badges */}
          <div className="flex items-start gap-4">
            <div className={cn(
              'w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl font-bold border shadow-inner flex-shrink-0 transition-transform duration-300',
              getLogoColor(index),
              isHovered && 'scale-105 rotate-2'
            )}>
              {gig.companyLogo ? (
                <img src={gig.companyLogo} alt={gig.company} className="w-12 h-12 rounded-xl object-cover" />
              ) : (
                getInitials(gig.company)
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="font-bold text-lg font-heading text-foreground group-hover:text-primary transition-colors line-clamp-1">
                  {gig.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-medium">
                <span className="flex items-center gap-1 text-foreground font-semibold">
                  <Building2 className="h-3.5 w-3.5 text-primary/70" />
                  {gig.company}
                  {gig.companyVerified && (
                    <CheckCircle className="h-3 w-3 text-emerald-400" />
                  )}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/20" />
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary/70" />
                  {gig.postedTime}
                </span>
              </div>
            </div>
          </div>

          {/* Badges / Tags row */}
          <div className="flex flex-wrap gap-1.5">
            {gig.isFeatured && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold border border-primary/30 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Featured
              </span>
            )}
            {gig.isUrgent && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30 flex items-center gap-1 animate-pulse">
                <Zap className="h-3 w-3" />
                Urgent
              </span>
            )}
            {gig.isNew && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                New
              </span>
            )}
            {gig.isRemote && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Remote
              </span>
            )}
            {gig.experienceLevel && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10">
                {getExperienceLabel(gig.experienceLevel)}
              </span>
            )}
            {gig.projectType && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-muted-foreground text-xs font-medium border border-white/10">
                {gig.projectType}
              </span>
            )}
          </div>

          {/* Description */}
          {showDescription && gig.description && viewMode === 'grid' && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {gig.description}
            </p>
          )}
        </div>

        {/* Footer / Bottom Actions & Payment */}
        <div className={cn(
          'mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4',
          viewMode === 'list' && 'mt-0 pt-0 border-t-0 md:border-l md:pl-6 md:min-w-[240px] flex-col md:items-end justify-center'
        )}>
          <div>
            <div className="font-mono font-bold text-lg text-primary flex items-center gap-1">
              {formatPayment()}
              <span className="text-xs font-normal text-muted-foreground">{getPaymentTypeLabel(gig.paymentType)}</span>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3 text-primary/70" />
              {gig.isRemote ? 'Remote Worldwide' : gig.location}
            </div>
          </div>

          {showActions && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleSave}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all"
                aria-label="Save gig"
              >
                {isSavedState ? (
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={handleShare}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 text-foreground transition-all hidden sm:flex"
                aria-label="Share gig"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-105 transition-all">
                <ChevronRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          )}
        </div>

        {/* Stats bar for grid view */}
        {showStats && viewMode === 'grid' && (
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/5 text-xs text-muted-foreground/80">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
              {gig.views} views
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-muted-foreground" />
              {gig.applications} applied
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default GigCard;