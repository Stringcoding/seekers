'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  BookmarkCheck,
  Loader2,
  Sparkles,
  Heart,
  Star,
  Bell,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface JobSaveButtonProps {
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'premium' | 'icon';
  size?: 'sm' | 'default' | 'lg';
  fullWidth?: boolean;
  showLabel?: boolean;
  labelPosition?: 'left' | 'right';
  onSave?: () => void;
  onRemove?: () => void;
  onError?: (error: string) => void;
  initialSaved?: boolean;
  iconType?: 'bookmark' | 'heart' | 'star' | 'bell' | 'clock';
  showCount?: boolean;
  count?: number;
  animate?: boolean;
}

export interface JobSaveButtonWithTooltipProps extends JobSaveButtonProps {
  tooltip?: string;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

export interface JobSaveButtonGroupProps {
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  className?: string;
  buttons?: Array<{
    iconType?: 'bookmark' | 'heart' | 'star' | 'bell' | 'clock';
    label?: string;
    variant?: 'default' | 'outline' | 'ghost' | 'premium';
    size?: 'sm' | 'default' | 'lg';
    onSave?: () => void;
    onRemove?: () => void;
    showCount?: boolean;
  }>;
}

// =============================================
// 1. JOB SAVE BUTTON COMPONENT
// =============================================

export const JobSaveButton = ({
  jobId,
  jobTitle,
  companyName,
  className,
  variant = 'default',
  size = 'default',
  fullWidth = false,
  showLabel = true,
  labelPosition = 'right',
  onSave,
  onRemove,
  onError,
  initialSaved = false,
  iconType = 'bookmark',
  showCount = false,
  count = 0,
  animate = true,
}: JobSaveButtonProps) => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const supabase = createClient();

  // State
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [saveCount, setSaveCount] = useState(count);
  const [isAnimating, setIsAnimating] = useState(false);

  // Check if job is saved on mount
  useEffect(() => {
    if (!user || initialSaved) return;

    const checkSaved = async () => {
      try {
        const { data, error } = await supabase
          .from('saved_jobs')
          .select('id')
          .eq('user_id', user.id)
          .eq('job_id', jobId)
          .maybeSingle();

        if (error) throw error;
        setIsSaved(!!data);
      } catch (error) {
        console.error('Error checking saved status:', error);
      }
    };

    checkSaved();
  }, [user, jobId, initialSaved, supabase]);

  // Icon mapping
  const getIcons = () => {
    switch (iconType) {
      case 'heart':
        return {
          saved: <Heart className="h-4 w-4 fill-current text-rose-400" />,
          unsaved: <Heart className="h-4 w-4 text-muted-foreground" />,
        };
      case 'star':
        return {
          saved: <Star className="h-4 w-4 fill-current text-amber-400" />,
          unsaved: <Star className="h-4 w-4 text-muted-foreground" />,
        };
      case 'bell':
        return {
          saved: <Bell className="h-4 w-4 fill-current text-primary" />,
          unsaved: <Bell className="h-4 w-4 text-muted-foreground" />,
        };
      case 'clock':
        return {
          saved: <Clock className="h-4 w-4 fill-current text-blue-400" />,
          unsaved: <Clock className="h-4 w-4 text-muted-foreground" />,
        };
      default:
        return {
          saved: <BookmarkCheck className="h-4 w-4 text-primary" />,
          unsaved: <Bookmark className="h-4 w-4 text-muted-foreground" />,
        };
    }
  };

  const icons = getIcons();

  const getLabel = () => {
    if (!showLabel) return '';
    return isSaved ? 'Saved' : 'Save';
  };

  // Glassmorphic Variant styles
  const variantStyles = {
    default: isSaved
      ? 'bg-primary/15 border-primary/30 text-primary backdrop-blur-xl hover:bg-primary/25 shadow-sm'
      : 'bg-white/5 border-white/10 text-foreground backdrop-blur-xl hover:bg-white/10 hover:border-white/20',
    outline: isSaved
      ? 'border-primary/40 bg-primary/10 text-primary backdrop-blur-xl hover:bg-primary/20'
      : 'border-white/10 bg-transparent text-foreground hover:bg-white/5 hover:border-white/20 backdrop-blur-md',
    ghost: isSaved
      ? 'text-primary bg-primary/10 hover:bg-primary/20 backdrop-blur-md'
      : 'text-muted-foreground hover:text-foreground hover:bg-white/10 backdrop-blur-sm',
    premium: isSaved
      ? 'bg-gradient-to-r from-primary via-purple-600 to-blue-600 text-white shadow-lg shadow-primary/20 hover:scale-[1.02]'
      : 'bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 text-primary border border-primary/20 hover:border-primary/40 backdrop-blur-xl',
    icon: isSaved
      ? 'text-primary bg-primary/15 border border-primary/30 backdrop-blur-xl'
      : 'text-muted-foreground bg-white/5 border border-white/10 hover:text-foreground hover:bg-white/10 backdrop-blur-xl',
  };

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-xl',
    default: 'h-10 px-4 text-sm gap-2 rounded-xl',
    lg: 'h-12 px-6 text-base gap-2.5 rounded-2xl',
  };

  const iconSizeStyles = {
    sm: 'h-3.5 w-3.5',
    default: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const getAnimationClass = () => {
    if (!animate || !isAnimating) return '';
    return isSaved ? 'animate-in zoom-in-50 duration-300' : 'animate-out zoom-out-50 duration-300';
  };

  const handleToggle = async () => {
    if (!user) {
      router.push(`/sign-in?redirect=${window.location.pathname}`);
      return;
    }

    if (isLoading) return;

    setIsLoading(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', user.id)
          .eq('job_id', jobId);

        if (error) throw error;

        setIsSaved(false);
        setSaveCount(prev => Math.max(0, prev - 1));
        onRemove?.();

        // Track activity
        try {
          await supabase
            .from('user_activity')
            .insert({
              user_id: user.id,
              action_type: 'saved_job',
              entity_type: 'job',
              entity_id: jobId,
              metadata: { job_title: jobTitle, company: companyName },
            });
        } catch (activityError) {
          console.warn('Activity tracking failed:', activityError);
        }

        // Fixed: Using Option 2
        addSuccess('Job removed from saved list');
      } else {
        const { error } = await supabase
          .from('saved_jobs')
          .insert({
            user_id: user.id,
            job_id: jobId,
          });

        if (error) throw error;

        setIsSaved(true);
        setSaveCount(prev => prev + 1);
        onSave?.();

        // Track activity
        try {
          await supabase
            .from('user_activity')
            .insert({
              user_id: user.id,
              action_type: 'saved_job',
              entity_type: 'job',
              entity_id: jobId,
              metadata: { job_title: jobTitle, company: companyName },
            });
        } catch (activityError) {
          console.warn('Activity tracking failed:', activityError);
        }

        // Fixed: Using Option 2
        addSuccess('Job saved successfully! 🎉');
      }

      if (animate) {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 300);
      }

    } catch (error: any) {
      console.error('Error toggling saved status:', error);
      // Fixed: Using Option 2
      addError(error.message || 'Failed to update saved status');
      onError?.(error.message || 'Failed to update saved status');
    } finally {
      setIsLoading(false);
    }
  };

  // Icon only variant
  if (variant === 'icon') {
    return (
      <button
        onClick={handleToggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          'relative p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center shadow-sm',
          variantStyles.icon,
          isHovered && 'scale-110 border-primary/40',
          isLoading && 'opacity-50 pointer-events-none',
          className
        )}
        disabled={isLoading || authLoading}
        aria-label={isSaved ? 'Remove from saved' : 'Save job'}
      >
        {isLoading ? (
          <Loader2 className={cn('animate-spin text-primary', iconSizeStyles[size])} />
        ) : (
          <span className={getAnimationClass()}>
            {isSaved ? icons.saved : icons.unsaved}
          </span>
        )}
        {showCount && saveCount > 0 && (
          <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shadow-md">
            {saveCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="relative inline-block">
      <Button
        onClick={handleToggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        variant="ghost"
        size={size}
        className={cn(
          'transition-all duration-300 font-medium',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          isLoading && 'opacity-70 pointer-events-none',
          isHovered && 'shadow-md scale-[1.01]',
          className
        )}
        disabled={isLoading || authLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className={cn('animate-spin text-primary', iconSizeStyles[size])} />
            <span>Updating...</span>
          </>
        ) : (
          <>
            {labelPosition === 'left' && showLabel && (
              <span className={getAnimationClass()}>{getLabel()}</span>
            )}

            <span className={getAnimationClass()}>
              {isSaved ? icons.saved : icons.unsaved}
            </span>

            {labelPosition === 'right' && showLabel && (
              <span className={getAnimationClass()}>{getLabel()}</span>
            )}

            {showCount && saveCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-md bg-white/10 text-xs font-mono">
                {saveCount}
              </span>
            )}
          </>
        )}
      </Button>
    </div>
  );
};

// =============================================
// 2. SAVE BUTTON WITH TOOLTIP
// =============================================

export const JobSaveButtonWithTooltip = ({
  tooltip = 'Save this job',
  tooltipPosition = 'top',
  ...props
}: JobSaveButtonWithTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <JobSaveButton {...props} />
      {showTooltip && (
        <div className={cn(
          'absolute z-50 px-2.5 py-1 rounded-xl bg-background/90 backdrop-blur-2xl border border-white/10 text-foreground text-xs font-medium whitespace-nowrap shadow-xl pointer-events-none animate-in fade-in zoom-in-95 duration-200',
          positionStyles[tooltipPosition]
        )}>
          {props.initialSaved ? 'Remove from saved' : tooltip}
        </div>
      )}
    </div>
  );
};

// =============================================
// 3. SAVE BUTTON GROUP
// =============================================

export const JobSaveButtonGroup = ({
  jobId,
  jobTitle,
  companyName,
  className,
  buttons = [
    { iconType: 'bookmark', label: 'Save', variant: 'default' },
    { iconType: 'heart', label: 'Favorite', variant: 'outline' },
    { iconType: 'bell', label: 'Alert', variant: 'ghost' },
  ],
}: JobSaveButtonGroupProps) => {
  return (
    <div className={cn('flex items-center gap-2.5 flex-wrap', className)}>
      {buttons.map((btn, index) => (
        <JobSaveButton
          key={index}
          jobId={jobId}
          jobTitle={jobTitle}
          companyName={companyName}
          iconType={btn.iconType}
          variant={btn.variant || 'default'}
          size={btn.size || 'default'}
          showLabel={!!btn.label}
          onSave={btn.onSave}
          onRemove={btn.onRemove}
          showCount={btn.showCount}
          className="flex-1 min-w-[100px]"
        />
      ))}
    </div>
  );
};

// =============================================
// 4. DEFAULT EXPORT
// =============================================

export default JobSaveButton;