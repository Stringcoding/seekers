'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';
import { User } from 'lucide-react';

// =============================================
// 1. ROOT AVATAR COMPONENT
// =============================================

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'xs' | 'sm' | 'default' | 'lg' | 'xl' | '2xl';
  variant?: 'default' | 'outline' | 'premium' | 'ghost';
  status?: 'online' | 'offline' | 'away' | 'busy' | 'none';
  fallback?: string;
  src?: string;
  alt?: string;
  initials?: string;
  delayMs?: number;
  glow?: boolean;
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({
    className,
    size = 'default',
    variant = 'default',
    status = 'none',
    fallback,
    src,
    alt = '',
    initials,
    delayMs = 0,
    glow = false,
    children,
    ...props
  }, ref) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);

    // Size mappings
    const sizeStyles = {
      xs: 'w-6 h-6 text-[10px]',
      sm: 'w-8 h-8 text-xs',
      default: 'w-10 h-10 text-sm',
      lg: 'w-12 h-12 text-base',
      xl: 'w-16 h-16 text-lg',
      '2xl': 'w-20 h-20 text-2xl',
    };

    // Glassmorphic variant styles
    const variantStyles = {
      default: cn(
        'bg-card/40 backdrop-blur-2xl',
        'border border-white/20 dark:border-white/10',
        'shadow-md shadow-black/10 dark:shadow-black/30'
      ),
      outline: cn(
        'bg-white/5 dark:bg-black/20 backdrop-blur-md',
        'border-2 border-white/30 dark:border-white/15',
        'shadow-sm'
      ),
      premium: cn(
        'bg-gradient-to-br from-primary/30 via-accent/20 to-primary/10 backdrop-blur-2xl',
        'border-2 border-white/40 dark:border-white/20',
        'shadow-lg shadow-primary/25 ring-2 ring-primary/20'
      ),
      ghost: cn(
        'bg-white/5 dark:bg-white/5 backdrop-blur-sm',
        'border border-white/10 hover:bg-white/10 transition-colors'
      ),
    };

    // Glassmorphic status indicators with glows
    const statusColors = {
      online: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]',
      offline: 'bg-slate-400/80 backdrop-blur-sm',
      away: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]',
      busy: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]',
      none: '',
    };

    // Status indicator sizes
    const statusSizes = {
      xs: 'w-2 h-2 -bottom-0.5 -right-0.5',
      sm: 'w-2.5 h-2.5 bottom-0 right-0',
      default: 'w-3 h-3 bottom-0 right-0',
      lg: 'w-3.5 h-3.5 bottom-0 right-0',
      xl: 'w-4 h-4 bottom-0.5 right-0.5',
      '2xl': 'w-5 h-5 bottom-1 right-1',
    };

    // Extract initials from string
    const getInitials = (name: string) => {
      if (!name) return '';
      const parts = name.trim().split(' ');
      if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    useEffect(() => {
      if (!src) {
        setIsLoaded(true);
        return;
      }

      const timer = setTimeout(() => {
        setIsLoaded(true);
      }, delayMs);

      return () => clearTimeout(timer);
    }, [src, delayMs]);

    const displayInitials = initials || (fallback ? getInitials(fallback) : '');

    return (
      <div
        ref={ref}
        className={cn(
          'relative inline-flex flex-shrink-0 items-center justify-center rounded-full select-none',
          sizeStyles[size],
          variantStyles[variant],
          glow && 'after:absolute after:inset-0 after:rounded-full after:bg-primary/20 after:blur-md after:-z-10',
          'transition-all duration-300 ease-out',
          className
        )}
        {...props}
      >
        {/* Render direct children if provided (compound pattern) */}
        {children ? (
          children
        ) : (
          <>
            {/* Image */}
            {src && !hasError && (
              <img
                src={src}
                alt={alt}
                className={cn(
                  'w-full h-full object-cover rounded-full transition-opacity duration-300',
                  isLoaded ? 'opacity-100' : 'opacity-0'
                )}
                onLoad={() => setIsLoaded(true)}
                onError={() => setHasError(true)}
              />
            )}

            {/* Fallback - Initials or Icon */}
            {(!src || hasError || !isLoaded) && (
              <div className="w-full h-full flex items-center justify-center text-foreground/80 font-semibold tracking-wider">
                {displayInitials || <User className="w-1/2 h-1/2 text-muted-foreground/60" />}
              </div>
            )}
          </>
        )}

        {/* Status Badge */}
        {status !== 'none' && (
          <span
            className={cn(
              'absolute rounded-full ring-2 ring-background/90 dark:ring-background/90',
              statusColors[status],
              statusSizes[size]
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

// =============================================
// 2. AVATAR IMAGE
// =============================================

export interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
}

export const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ className, fallback, alt = '', ...props }, ref) => {
    const [hasError, setHasError] = useState(false);

    if (hasError && fallback) {
      return <AvatarFallback>{fallback}</AvatarFallback>;
    }

    return (
      <img
        ref={ref}
        className={cn('w-full h-full object-cover rounded-full', className)}
        onError={() => setHasError(true)}
        alt={alt}
        {...props}
      />
    );
  }
);

AvatarImage.displayName = 'AvatarImage';

// =============================================
// 3. AVATAR FALLBACK
// =============================================

export interface AvatarFallbackProps extends React.HTMLAttributes<HTMLDivElement> {
  delayMs?: number;
}

export const AvatarFallback = React.forwardRef<HTMLDivElement, AvatarFallbackProps>(
  ({ className, children, delayMs = 0, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(delayMs === 0);

    useEffect(() => {
      if (delayMs > 0) {
        const timer = setTimeout(() => setIsVisible(true), delayMs);
        return () => clearTimeout(timer);
      }
    }, [delayMs]);

    if (!isVisible) return null;

    return (
      <div
        ref={ref}
        className={cn(
          'w-full h-full flex items-center justify-center rounded-full',
          'bg-white/10 dark:bg-white/5 backdrop-blur-md',
          'text-foreground/80 font-medium tracking-wider',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

AvatarFallback.displayName = 'AvatarFallback';

// =============================================
// 4. AVATAR GROUP
// =============================================

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: AvatarProps['size'];
  spacing?: 'sm' | 'default' | 'lg';
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, children, max = 5, size = 'default', spacing = 'default', ...props }, ref) => {
    const childrenArray = React.Children.toArray(children);
    const total = childrenArray.length;
    const visible = Math.min(total, max);
    const remaining = total - max;

    // Negative margin overlapping
    const spacingStyles = {
      sm: '-space-x-2',
      default: '-space-x-3.5',
      lg: '-space-x-5',
    };

    // Remaining indicator size mappings
    const remainingSizes = {
      xs: 'w-6 h-6 text-[9px]',
      sm: 'w-8 h-8 text-[11px]',
      default: 'w-10 h-10 text-xs',
      lg: 'w-12 h-12 text-sm',
      xl: 'w-16 h-16 text-base',
      '2xl': 'w-20 h-20 text-lg',
    };

    return (
      <div
        ref={ref}
        className={cn('flex items-center', spacingStyles[spacing], className)}
        {...props}
      >
        {childrenArray.slice(0, visible).map((child, index) => (
          <div
            key={index}
            className="relative transition-transform duration-200 hover:z-20 hover:scale-105"
            style={{ zIndex: visible - index }}
          >
            {React.cloneElement(child as React.ReactElement<any>, {
              size,
              className: cn(
                'ring-2 ring-background/80 dark:ring-background/90 shadow-md',
                (child as React.ReactElement<any>).props.className
              ),
            })}
          </div>
        ))}

        {remaining > 0 && (
          <div
            className={cn(
              'relative flex items-center justify-center rounded-full font-semibold',
              'bg-card/60 backdrop-blur-2xl border border-white/20 dark:border-white/10',
              'text-foreground/90 shadow-lg ring-2 ring-background/80 dark:ring-background/90',
              'hover:scale-105 transition-transform duration-200 cursor-default z-0',
              remainingSizes[size]
            )}
          >
            +{remaining}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';

// =============================================
// 5. AVATAR WITH TOOLTIP
// =============================================

export interface AvatarWithTooltipProps extends AvatarProps {
  tooltip?: string;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

export const AvatarWithTooltip = React.forwardRef<HTMLDivElement, AvatarWithTooltipProps>(
  ({ tooltip, tooltipPosition = 'top', ...props }, ref) => {
    if (!tooltip) {
      return <Avatar ref={ref} {...props} />;
    }

    const positionStyles = {
      top: 'bottom-full left-1/2 -translate-x-1/2 mb-2.5',
      bottom: 'top-full left-1/2 -translate-x-1/2 mt-2.5',
      left: 'right-full top-1/2 -translate-y-1/2 mr-2.5',
      right: 'left-full top-1/2 -translate-y-1/2 ml-2.5',
    };

    return (
      <div ref={ref} className="relative inline-block group">
        <Avatar {...props} />

        {/* Glassmorphic Tooltip Card */}
        <div
          className={cn(
            'absolute z-50 pointer-events-none',
            'px-2.5 py-1 rounded-xl',
            'bg-card/80 backdrop-blur-2xl border border-white/20 dark:border-white/10',
            'text-foreground text-xs font-medium tracking-wide shadow-xl shadow-black/20',
            'whitespace-nowrap',
            'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100',
            'transition-all duration-200 ease-out',
            positionStyles[tooltipPosition]
          )}
        >
          {tooltip}
        </div>
      </div>
    );
  }
);

AvatarWithTooltip.displayName = 'AvatarWithTooltip';

// =============================================
// 6. EXPORTS
// =============================================

export default Avatar;