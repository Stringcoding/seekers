'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  Briefcase,
  Users,
  Star,
  CheckCircle,
  Sparkles,
  Zap,
  Globe,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Share2,
  Calendar,
  ChevronRight,
  Crown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// =============================================
// TYPES
// =============================================

export interface Company {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  referral_program?: string | null;
  is_verified?: boolean;
  is_featured?: boolean;
  founded_year?: number | null;
  headquarters?: string | null;
  company_size?: string | null;
  created_at?: string;
  updated_at?: string;
  job_count?: number;
  rating?: number;
  review_count?: number;
  is_hiring?: boolean;
  industries?: string[];
  perks?: string[];
  social?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

export interface CompanyCardProps {
  company: Company;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'featured';
  showActions?: boolean;
  showStats?: boolean;
  showDescription?: boolean;
  showPerks?: boolean;
  onSave?: (companyId: string) => void;
  onShare?: (companyId: string) => void;
  isSaved?: boolean;
  loading?: boolean;
  index?: number;
}

// =============================================
// COMPONENT
// =============================================

export const CompanyCard = ({
  company,
  className,
  variant = 'default',
  showActions = true,
  showStats = true,
  showDescription = true,
  showPerks = true,
  onSave,
  onShare,
  isSaved = false,
  loading = false,
  index = 0,
}: CompanyCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isSavedState, setIsSavedState] = useState(isSaved);

  // Get initials for logo placeholder
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Format company size
  const formatCompanySize = (size: string | null | undefined) => {
    if (!size) return 'Unknown';
    return size + ' employees';
  };

  // Get gradient color based on index for logo background
  const getLogoGradient = (index: number) => {
    const gradients = [
      'from-blue-500/20 via-indigo-500/15 to-purple-500/20 border-blue-500/30 text-blue-400',
      'from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border-emerald-500/30 text-emerald-400',
      'from-purple-500/20 via-fuchsia-500/15 to-pink-500/20 border-purple-500/30 text-purple-400',
      'from-amber-500/20 via-orange-500/15 to-yellow-500/20 border-amber-500/30 text-amber-400',
      'from-rose-500/20 via-pink-500/15 to-red-500/20 border-rose-500/30 text-rose-400',
      'from-cyan-500/20 via-sky-500/15 to-blue-500/20 border-cyan-500/30 text-cyan-400',
    ];
    return gradients[index % gradients.length];
  };

  // Handle save toggle
  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newSavedState = !isSavedState;
    setIsSavedState(newSavedState);
    onSave?.(company.id);
  };

  // Handle share
  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onShare?.(company.id);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${company.name} - Company`,
          text: `Check out ${company.name} on AI Seeker`,
          url: `${window.location.origin}/companies/${company.slug}`,
        });
      } catch {
        // User cancelled share dialog
      }
    }
  };

  // Loading state
  if (loading) {
    return (
      <Card className={cn('p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4', className)}>
        <div className="flex items-start gap-4">
          <Skeleton className="h-14 w-14 rounded-2xl bg-white/10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4 bg-white/10 rounded-xl" />
            <Skeleton className="h-4 w-1/2 bg-white/10 rounded-xl" />
          </div>
        </div>
        <Skeleton className="h-12 w-full bg-white/10 rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 bg-white/10 rounded-lg" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-lg" />
          <Skeleton className="h-6 w-16 bg-white/10 rounded-lg" />
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <Link href={`/companies/${company.slug}`} className="block">
        <div className={cn(
          'flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-primary/40 hover:bg-white/10 transition-all group shadow-sm',
          className
        )}>
          <div className={cn(
            'w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center text-sm font-bold border flex-shrink-0 shadow-inner',
            getLogoGradient(index)
          )}>
            {company.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name}
                className="w-9 h-9 rounded-lg object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              getInitials(company.name)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm group-hover:text-primary transition-colors truncate text-foreground">
                {company.name}
              </span>
              {company.is_verified && (
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1 font-mono">
                <Briefcase className="h-3 w-3 text-primary" />
                {company.job_count || 0} jobs
              </span>
              {company.headquarters && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    {company.headquarters}
                  </span>
                </>
              )}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>
      </Link>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Link href={`/companies/${company.slug}`} className="block">
        <Card className={cn(
          'p-4.5 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-primary/40 hover:bg-white/10 hover:shadow-xl transition-all group relative overflow-hidden',
          className
        )}>
          <div className="flex items-start gap-3.5">
            <div className={cn(
              'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center text-base font-bold border flex-shrink-0 shadow-inner',
              getLogoGradient(index)
            )}>
              {company.logo_url ? (
                <img
                  src={company.logo_url}
                  alt={company.name}
                  className="w-10 h-10 rounded-xl object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                getInitials(company.name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm group-hover:text-primary transition-colors truncate text-foreground">
                  {company.name}
                </h4>
                {company.is_verified && (
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                )}
                {company.is_featured && (
                  <Sparkles className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1.5">
                <span className="flex items-center gap-1 font-mono">
                  <Briefcase className="h-3 w-3 text-primary" />
                  {company.job_count || 0} jobs
                </span>
                {company.headquarters && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3" />
                      {company.headquarters}
                    </span>
                  </>
                )}
                {company.is_hiring && (
                  <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-[10px] font-bold border border-primary/30 animate-pulse flex items-center gap-1">
                    <Zap className="h-2.5 w-2.5" />
                    Hiring
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  // Featured variant
  if (variant === 'featured') {
    return (
      <Link href={`/companies/${company.slug}`} className="block">
        <Card className={cn(
          'p-6 rounded-3xl bg-gradient-to-br from-primary/10 via-white/5 to-purple-600/10 backdrop-blur-2xl border border-primary/30 hover:border-primary/60 hover:shadow-2xl transition-all group relative overflow-hidden',
          className
        )}>
          {/* Ambient background glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

          {company.is_featured && (
            <div className="absolute top-4 right-4 z-10">
              <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-primary/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold flex items-center gap-1 backdrop-blur-xl shadow-sm">
                <Crown className="h-3.5 w-3.5 text-amber-400" />
                Featured Partner
              </span>
            </div>
          )}

          <div className="flex items-start gap-4 relative z-10">
            <div className={cn(
              'w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl font-bold border flex-shrink-0 shadow-xl',
              getLogoGradient(index)
            )}>
              {company.logo_url ? (
                <img
                  src={company.logo_url}
                  alt={company.name}
                  className="w-14 h-14 rounded-xl object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                getInitials(company.name)
              )}
            </div>
            <div className="flex-1 min-w-0 pr-16">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold group-hover:text-primary transition-colors truncate text-foreground">
                  {company.name}
                </h3>
                {company.is_verified && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-emerald-400" />
                    Verified
                  </span>
                )}
              </div>
              {company.description && (
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                  {company.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3.5 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1 font-mono font-medium text-foreground">
                  <Briefcase className="h-4 w-4 text-primary" />
                  {company.job_count || 0} open jobs
                </span>
                {company.headquarters && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {company.headquarters}
                  </span>
                )}
                {company.company_size && (
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    {formatCompanySize(company.company_size)}
                  </span>
                )}
                {company.founded_year && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    Est. {company.founded_year}
                  </span>
                )}
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex items-center gap-3 mt-5 pt-4 border-t border-white/10 relative z-10">
              <Button className="flex-1 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:scale-[1.01] transition-all gap-2 group/btn font-semibold">
                Explore Careers
                <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
              <button
                onClick={handleSave}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl"
                aria-label="Save company"
              >
                {isSavedState ? (
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </Card>
      </Link>
    );
  }

  // Default variant
  return (
    <Link href={`/companies/${company.slug}`} className="block">
      <Card
        className={cn(
          'p-6 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-primary/40 hover:bg-white/[0.07] hover:shadow-2xl transition-all duration-300 group relative overflow-hidden',
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Ambient background glow on hover */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Header */}
        <div className="flex items-start gap-4 relative z-10">
          {/* Logo */}
          <div className={cn(
            'w-15 h-15 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl font-bold border flex-shrink-0 shadow-xl transition-transform duration-300',
            getLogoGradient(index),
            isHovered && 'scale-105'
          )}>
            {company.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name}
                className="w-13 h-13 rounded-xl object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              getInitials(company.name)
            )}
          </div>

          {/* Company Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors truncate text-foreground">
                    {company.name}
                  </h3>
                  {company.is_verified && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle className="h-2.5 w-2.5 text-emerald-400" />
                      Verified
                    </span>
                  )}
                  {company.is_featured && (
                    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-[10px] font-bold border border-primary/30 flex items-center gap-1">
                      <Sparkles className="h-2.5 w-2.5 text-primary" />
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground mt-1.5">
                  <span className="flex items-center gap-1 font-mono font-medium text-foreground">
                    <Briefcase className="h-3.5 w-3.5 text-primary" />
                    {company.job_count || 0} jobs
                  </span>
                  {company.headquarters && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        {company.headquarters}
                      </span>
                    </>
                  )}
                  {company.is_hiring && (
                    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono text-[10px] font-bold border border-primary/30 animate-pulse flex items-center gap-1">
                      <Zap className="h-2.5 w-2.5" />
                      Hiring
                    </span>
                  )}
                </div>
              </div>
              {showActions && (
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={handleSave}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl shadow-sm"
                    aria-label="Save company"
                  >
                    {isSavedState ? (
                      <BookmarkCheck className="h-4 w-4 text-primary" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-muted-foreground hover:text-foreground backdrop-blur-xl shadow-sm"
                    aria-label="Share company"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {showDescription && company.description && (
          <p className="text-sm text-muted-foreground mt-3.5 line-clamp-2 leading-relaxed relative z-10">
            {company.description}
          </p>
        )}

        {/* Stats */}
        {showStats && (
          <div className="flex flex-wrap items-center gap-4 mt-3.5 text-xs text-muted-foreground relative z-10">
            {company.rating && (
              <span className="flex items-center gap-1 font-mono font-bold text-foreground">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                {company.rating.toFixed(1)}
                {company.review_count && (
                  <span className="text-muted-foreground font-normal">({company.review_count})</span>
                )}
              </span>
            )}
            {company.company_size && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                {formatCompanySize(company.company_size)}
              </span>
            )}
            {company.founded_year && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                Est. {company.founded_year}
              </span>
            )}
          </div>
        )}

        {/* Perks */}
        {showPerks && company.perks && company.perks.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3.5 relative z-10">
            {company.perks.slice(0, 3).map((perk) => (
              <span key={perk} className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-muted-foreground text-xs font-medium backdrop-blur-xl">
                {perk}
              </span>
            ))}
            {company.perks.length > 3 && (
              <span className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-muted-foreground text-xs font-medium backdrop-blur-xl">
                +{company.perks.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-white/10 relative z-10">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {company.website_url && (
              <Link
                href={company.website_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 hover:text-primary transition-colors font-medium"
              >
                <Globe className="h-3.5 w-3.5" />
                Website
              </Link>
            )}
            {company.social?.linkedin && (
              <Link
                href={company.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-primary transition-colors font-medium"
              >
                LinkedIn
              </Link>
            )}
          </div>
          <span className="text-xs font-bold text-primary group-hover:underline flex items-center gap-1">
            View Company
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </Card>
    </Link>
  );
};

export default CompanyCard;