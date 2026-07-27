'use client';

import { useState } from 'react';
import {
  Hash,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface JobReferenceIdProps {
  referenceId: string;
  className?: string;
  showLabel?: boolean;
  showCopy?: boolean;
  showBadge?: boolean;
  variant?: 'default' | 'premium' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
  copyable?: boolean;
  trackable?: boolean;
  onCopy?: () => void;
  onView?: () => void;
}

export interface ReferenceIdBadgeProps {
  referenceId: string;
  className?: string;
  size?: 'sm' | 'default' | 'lg';
  onClick?: () => void;
}

export interface ReferenceIdCardProps {
  referenceId: string;
  jobTitle?: string;
  companyName?: string;
  className?: string;
  copyable?: boolean;
  trackable?: boolean;
  onCopy?: () => void;
}

export interface ReferenceIdListProps {
  referenceIds: string[];
  className?: string;
  maxDisplay?: number;
  onSelect?: (id: string) => void;
}

// =============================================
// 1. JOB REFERENCE ID COMPONENT
// =============================================

export const JobReferenceId = ({
  referenceId,
  className,
  showLabel = true,
  showCopy = true,
  showBadge = true,
  variant = 'default',
  size = 'default',
  copyable = true,
  trackable = false,
  onCopy,
  onView,
}: JobReferenceIdProps) => {
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const [isCopied, setIsCopied] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Size styles
  const sizeStyles = {
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    default: 'text-sm px-3.5 py-2 gap-2',
    lg: 'text-base px-4.5 py-2.5 gap-2.5',
  };

  // Glassmorphic Variant styles
  const variantStyles = {
    default: 'bg-white/5 backdrop-blur-xl border border-white/10 hover:border-primary/40 hover:bg-white/10',
    premium: 'bg-gradient-to-r from-primary/15 via-purple-500/10 to-blue-500/15 backdrop-blur-2xl border border-primary/30 hover:border-primary/50 shadow-lg shadow-primary/5',
    outline: 'bg-transparent border border-white/10 hover:bg-white/5 hover:border-white/20 backdrop-blur-md',
    ghost: 'bg-transparent border-0 hover:bg-white/5 backdrop-blur-sm',
  };

  // Icon sizing
  const iconSizes = {
    sm: 'h-3 w-3',
    default: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  const handleCopy = async () => {
    if (!copyable) return;

    try {
      await navigator.clipboard.writeText(referenceId);
      setIsCopied(true);
      // Fixed: Using Option 2
      addSuccess('Reference ID copied to clipboard');
      onCopy?.();

      setTimeout(() => {
        setIsCopied(false);
      }, 3000);
    } catch (error) {
      // Fixed: Using Option 2
      addError('Failed to copy reference ID');
    }
  };

  const handleView = () => {
    if (trackable && !isRevealed) {
      setIsRevealed(true);
    }
    onView?.();
  };

  const formatReferenceId = (id: string) => {
    if (!id || typeof id !== 'string') return 'REF-0000';
    const cleaned = id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (cleaned.length <= 8) return cleaned;

    const chunks = [];
    for (let i = 0; i < cleaned.length; i += 4) {
      chunks.push(cleaned.slice(i, i + 4));
    }
    return chunks.join('-');
  };

  const displayId = formatReferenceId(referenceId);

  return (
    <div
      className={cn('inline-flex items-center gap-2.5 flex-wrap', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {showLabel && (
        <span className="text-xs text-muted-foreground/80 font-medium flex items-center gap-1">
          <Hash className="h-3.5 w-3.5 text-primary" />
          <span>Ref ID:</span>
        </span>
      )}

      <div
        className={cn(
          'flex items-center rounded-xl transition-all duration-300 relative overflow-hidden group',
          sizeStyles[size],
          variantStyles[variant],
          isHovered && 'scale-[1.01]'
        )}
      >
        <span className="font-mono font-semibold tracking-wider text-foreground">
          {trackable && !isRevealed ? (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              {displayId.slice(0, 4)}
              <span className="tracking-widest">••••</span>
              {displayId.slice(-4)}
            </span>
          ) : (
            displayId
          )}
        </span>

        {showBadge && (
          <span className="ml-1 px-1.5 py-0.5 rounded-md bg-primary/20 text-primary text-[10px] font-mono font-bold tracking-wider">
            SECURE
          </span>
        )}

        <div className="flex items-center gap-1 ml-1 pl-1.5 border-l border-white/10">
          {copyable && showCopy && (
            <button
              onClick={handleCopy}
              className={cn(
                'p-1.5 rounded-lg transition-all',
                isCopied
                  ? 'text-emerald-400 bg-emerald-500/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
              )}
              aria-label="Copy reference ID"
            >
              {isCopied ? (
                <Check className={iconSizes[size]} />
              ) : (
                <Copy className={iconSizes[size]} />
              )}
            </button>
          )}

          {trackable && (
            <button
              onClick={handleView}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
              aria-label={isRevealed ? 'Hide reference ID' : 'Show reference ID'}
            >
              {isRevealed ? (
                <EyeOff className={iconSizes[size]} />
              ) : (
                <Eye className={iconSizes[size]} />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// =============================================
// 2. REFERENCE ID BADGE
// =============================================

export const ReferenceIdBadge = ({
  referenceId,
  className,
  size = 'default',
  onClick,
}: ReferenceIdBadgeProps) => {
  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5',
    default: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5',
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 font-mono font-medium rounded-lg',
        'bg-white/5 backdrop-blur-xl border border-white/10 text-foreground',
        'hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all cursor-pointer shadow-sm',
        sizeStyles[size],
        className
      )}
    >
      <Hash className="h-3 w-3 opacity-70" />
      <span>{referenceId}</span>
    </div>
  );
};

// =============================================
// 3. REFERENCE ID CARD
// =============================================

export const ReferenceIdCard = ({
  referenceId,
  jobTitle,
  companyName,
  className,
  copyable = true,
  trackable = true,
  onCopy,
}: ReferenceIdCardProps) => {
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const [isCopied, setIsCopied] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referenceId);
      setIsCopied(true);
      // Fixed: Using Option 2
      addSuccess('Reference ID copied to clipboard');
      onCopy?.();
      setTimeout(() => setIsCopied(false), 3000);
    } catch (error) {
      // Fixed: Using Option 2
      addError('Failed to copy reference ID');
    }
  };

  return (
    <Card className={cn(
      'p-5 rounded-2xl relative overflow-hidden',
      'bg-background/40 backdrop-blur-2xl border border-white/10 shadow-xl',
      'hover:border-primary/30 transition-all duration-300',
      className
    )}>
      {/* Ambient Backlight */}
      <div className="absolute -top-16 -right-16 w-32 h-32 bg-primary/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl border border-primary/30 bg-primary/10 backdrop-blur-md text-primary shadow-inner">
            <Hash className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Reference Tracker</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary text-[10px] font-semibold">
                <Sparkles className="h-2.5 w-2.5" />
                Verified
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <span className="font-mono font-bold text-lg tracking-wider text-foreground">
                {trackable && !isRevealed ? (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    {referenceId.slice(0, 4)}
                    <span className="tracking-widest">••••</span>
                    {referenceId.slice(-4)}
                  </span>
                ) : (
                  referenceId
                )}
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className={cn(
                    'p-2 rounded-xl transition-all border border-white/10 backdrop-blur-md',
                    isCopied
                      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
                  )}
                  aria-label="Copy reference ID"
                >
                  {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>

                {trackable && (
                  <button
                    onClick={() => setIsRevealed(!isRevealed)}
                    className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all border border-white/10 backdrop-blur-md"
                    aria-label={isRevealed ? 'Hide reference ID' : 'Show reference ID'}
                  >
                    {isRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </div>

            {(jobTitle || companyName) && (
              <p className="text-xs text-muted-foreground/80 pt-1 flex items-center gap-1.5">
                {jobTitle && <span className="font-medium text-foreground/90">{jobTitle}</span>}
                {jobTitle && companyName && <span className="text-muted-foreground">•</span>}
                {companyName && <span>{companyName}</span>}
              </p>
            )}
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <span>Secured</span>
        </div>
      </div>
    </Card>
  );
};

// =============================================
// 4. REFERENCE ID LIST
// =============================================

export const ReferenceIdList = ({
  referenceIds,
  className,
  maxDisplay = 5,
  onSelect,
}: ReferenceIdListProps) => {
  const [showAll, setShowAll] = useState(false);
  const displayIds = showAll ? referenceIds : referenceIds.slice(0, maxDisplay);
  const remaining = referenceIds.length - maxDisplay;

  const handleCopy = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(id);
      // You could add a toast here
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className={cn('space-y-2.5', className)}>
      {displayIds.map((id, index) => (
        <div
          key={id}
          className="w-full flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 hover:border-primary/30 transition-all group cursor-pointer shadow-sm"
          onClick={() => onSelect?.(id)}
        >
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-mono text-muted-foreground font-semibold">
              #{index + 1}
            </span>
            <span className="font-mono text-sm font-medium tracking-wide text-foreground">{id}</span>
          </div>

          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg hover:bg-white/10"
              onClick={(e) => handleCopy(id, e)}
            >
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg hover:bg-white/10">
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </div>
        </div>
      ))}

      {referenceIds.length > maxDisplay && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="text-xs text-primary hover:underline font-semibold px-1 pt-1 block"
        >
          Show {remaining} more reference IDs...
        </button>
      )}

      {showAll && referenceIds.length > maxDisplay && (
        <button
          onClick={() => setShowAll(false)}
          className="text-xs text-muted-foreground hover:text-foreground font-semibold px-1 pt-1 block"
        >
          Show less
        </button>
      )}
    </div>
  );
};

// =============================================
// 5. DEFAULT EXPORT
// =============================================

export default JobReferenceId;