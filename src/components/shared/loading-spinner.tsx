'use client';

import { useState, useEffect } from 'react';
import { Loader2, Sparkles, Zap, Rocket, Loader, Circle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface LoadingSpinnerProps {
  size?: 'xs' | 'sm' | 'default' | 'lg' | 'xl' | '2xl';
  variant?: 'default' | 'primary' | 'secondary' | 'premium' | 'dark' | 'light' | any;
  label?: string;
  showLabel?: boolean;
  labelPosition?: 'right' | 'bottom' | 'top' | 'left';
  className?: string;
  spinnerClassName?: string;
  labelClassName?: string;
  speed?: 'slow' | 'default' | 'fast';
  thickness?: 'thin' | 'default' | 'thick';
  type?: 'spinner' | 'dots' | 'pulse' | 'bars' | 'circle' | 'bounce' | 'wave' | 'custom';
  customIcon?: React.ReactNode;
  overlay?: boolean;
  fullScreen?: boolean;
  delay?: number;
  minDuration?: number;
  children?: React.ReactNode;
}

// Size mapping
const sizeMap = {
  xs: { container: 'h-4 w-4', text: 'text-xs', gap: 'gap-1.5' },
  sm: { container: 'h-6 w-6', text: 'text-sm', gap: 'gap-2' },
  default: { container: 'h-8 w-8', text: 'text-base', gap: 'gap-2.5' },
  lg: { container: 'h-12 w-12', text: 'text-lg', gap: 'gap-3' },
  xl: { container: 'h-16 w-16', text: 'text-xl', gap: 'gap-3.5' },
  '2xl': { container: 'h-20 w-20', text: 'text-2xl', gap: 'gap-4' },
};

// Speed mapping
const speedMap = {
  slow: 'animate-[spin_1.5s_linear_infinite]',
  default: 'animate-spin',
  fast: 'animate-[spin_0.5s_linear_infinite]',
};

// Thickness mapping
const thicknessMap = {
  thin: 'border-2',
  default: 'border-4',
  thick: 'border-[6px]',
};

// Variant colors with rose/primary theme consistency
const variantColors = {
  default: 'text-muted-foreground border-muted-foreground/30',
  primary: 'text-rose-600 border-rose-600/30',
  secondary: 'text-secondary-foreground border-secondary-foreground/30',
  premium: 'text-rose-500 border-rose-500/30 bg-gradient-to-r from-rose-500 via-rose-600 to-orange-500',
  dark: 'text-foreground border-foreground/30',
  light: 'text-white border-white/30',
};

// ✅ FIXED: Define valid variant keys as a type
type VariantKey = keyof typeof variantColors;

// ✅ FIXED: Helper function to safely get variant color
const getSafeVariantColor = (variant: any): string => {
  if (!variant) return variantColors.primary;
  // Check if it's a valid key
  if (typeof variant === 'string' && variant in variantColors) {
    return variantColors[variant as VariantKey];
  }
  return variantColors.primary;
};

export const LoadingSpinner = ({
  size = 'default',
  variant = 'primary',
  label,
  showLabel = false,
  labelPosition = 'right',
  className,
  spinnerClassName,
  labelClassName,
  speed = 'default',
  thickness = 'default',
  type = 'spinner',
  customIcon,
  overlay = false,
  fullScreen = false,
  delay = 0,
  minDuration = 0,
  children,
}: LoadingSpinnerProps) => {
  const [isVisible, setIsVisible] = useState(delay === 0);
  const [isMinDurationMet, setIsMinDurationMet] = useState(false);

  // Handle delay
  useEffect(() => {
    if (delay > 0) {
      const timer = setTimeout(() => setIsVisible(true), delay);
      return () => clearTimeout(timer);
    }
  }, [delay]);

  // Handle min duration
  useEffect(() => {
    if (minDuration > 0) {
      const timer = setTimeout(() => setIsMinDurationMet(true), minDuration);
      return () => clearTimeout(timer);
    }
  }, [minDuration]);

  if (!isVisible || (minDuration > 0 && !isMinDurationMet && children)) {
    return children || null;
  }

  const sizeClasses = sizeMap[size];
  const speedClass = speedMap[speed];
  // ✅ FIXED: Use safe helper function
  const variantClass = getSafeVariantColor(variant);

  // Label position classes
  const labelPositionClasses = {
    right: 'flex-row',
    bottom: 'flex-col',
    top: 'flex-col-reverse',
    left: 'flex-row-reverse',
  };

  // Render spinner based on type
  const renderSpinner = () => {
    switch (type) {
      case 'dots':
        return (
          <div className="flex gap-1.5 items-center">
            <div className={cn(
              'rounded-full animate-bounce shadow-sm',
              size === 'xs' ? 'h-2 w-2' : size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
              variant === 'light' ? 'bg-white' : 'bg-rose-600'
            )} style={{ animationDelay: '0ms' }} />
            <div className={cn(
              'rounded-full animate-bounce shadow-sm',
              size === 'xs' ? 'h-2 w-2' : size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
              variant === 'light' ? 'bg-white/80' : 'bg-rose-500/80'
            )} style={{ animationDelay: '150ms' }} />
            <div className={cn(
              'rounded-full animate-bounce shadow-sm',
              size === 'xs' ? 'h-2 w-2' : size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
              variant === 'light' ? 'bg-white/60' : 'bg-rose-400/60'
            )} style={{ animationDelay: '300ms' }} />
          </div>
        );

      case 'pulse':
        return (
          <div className={cn('relative flex items-center justify-center', sizeClasses.container)}>
            <div className={cn(
              'absolute inset-0 rounded-full animate-ping',
              variant === 'light' ? 'bg-white/40' : 'bg-rose-500/30'
            )} />
            <div className={cn(
              'absolute inset-2 rounded-full shadow-md',
              variant === 'light' ? 'bg-white' : 'bg-rose-600'
            )} />
          </div>
        );

      case 'bars':
        return (
          <div className="flex gap-1.5 items-end h-8">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  'w-1.5 rounded-full animate-pulse shadow-sm',
                  variant === 'light' ? 'bg-white' : 'bg-rose-600'
                )}
                style={{
                  height: `${30 + i * 20}%`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))}
          </div>
        );

      case 'circle':
        return (
          <div className={cn('relative', sizeClasses.container)}>
            <svg
              className={cn('animate-spin', speedClass, sizeClasses.container, variantClass)}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2.5"
                className="opacity-20"
              />
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2.5"
                className="opacity-90"
                strokeDasharray="50"
                strokeDashoffset="20"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );

      case 'bounce':
        return (
          <div className="flex gap-1.5 items-center">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-full animate-bounce shadow-md',
                  size === 'xs' ? 'h-2 w-2' : size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
                  variant === 'light' ? 'bg-white' : 'bg-rose-600'
                )}
                style={{
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: '0.6s',
                }}
              />
            ))}
          </div>
        );

      case 'wave':
        return (
          <div className="flex gap-1 items-center h-8">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  'w-1.5 rounded-full animate-pulse',
                  variant === 'light' ? 'bg-white' : 'bg-rose-600'
                )}
                style={{
                  height: '80%',
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        );

      case 'custom':
        return customIcon || <Loader2 className={cn('animate-spin text-rose-600', sizeClasses.container, spinnerClassName)} />;

      default:
        return (
          <div className={cn('relative flex items-center justify-center', sizeClasses.container)}>
            <Loader2 className={cn(
              'animate-spin',
              speedClass,
              sizeClasses.container,
              variant === 'premium' ? 'text-rose-600' : variantClass,
              spinnerClassName
            )} />
            {variant === 'premium' && (
              <div className="absolute inset-0 animate-pulse flex items-center justify-center pointer-events-none">
                <Sparkles className={cn(
                  'text-rose-400/70',
                  size === 'xs' ? 'h-2 w-2' :
                    size === 'sm' ? 'h-3 w-3' :
                      size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
                )} />
              </div>
            )}
          </div>
        );
    }
  };

  const containerClasses = cn(
    'inline-flex items-center justify-center',
    labelPositionClasses[labelPosition],
    sizeClasses.gap,
    className
  );

  // Overlay or full screen with glassmorphism
  if (overlay || fullScreen) {
    return (
      <div className={cn(
        'flex items-center justify-center p-6',
        fullScreen ? 'fixed inset-0 z-50' : 'absolute inset-0 z-20',
        'bg-background/70 dark:bg-zinc-950/75 backdrop-blur-2xl transition-all duration-300 shadow-2xl',
        fullScreen ? 'border-0' : 'rounded-3xl'
      )}>
        <div className={cn(
          'flex flex-col items-center justify-center p-8 rounded-3xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-white/20 dark:border-white/10 shadow-2xl shadow-rose-500/10',
          containerClasses
        )}>
          {renderSpinner()}
          {(showLabel || label) && (
            <span className={cn(
              sizeClasses.text,
              'font-semibold tracking-tight',
              variant === 'light' ? 'text-white' : 'text-foreground',
              labelClassName
            )}>
              {label || 'Loading workspace...'}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={containerClasses}>
      {renderSpinner()}
      {(showLabel || label) && (
        <span className={cn(
          sizeClasses.text,
          'font-semibold tracking-tight',
          variant === 'light' ? 'text-white' : 'text-foreground',
          labelClassName
        )}>
          {label || 'Loading...'}
        </span>
      )}
    </div>
  );
};

// =============================================
// 2. LOADING OVERLAY
// =============================================

export interface LoadingOverlayProps {
  children: React.ReactNode;
  isLoading: boolean;
  spinner?: React.ReactNode;
  className?: string;
  spinnerClassName?: string;
  backdrop?: boolean;
  blur?: boolean;
  variant?: LoadingSpinnerProps['variant'];
  size?: LoadingSpinnerProps['size'];
  label?: string;
}

export const LoadingOverlay = ({
  children,
  isLoading,
  spinner,
  className,
  spinnerClassName,
  backdrop = true,
  blur = true,
  variant = 'primary',
  size = 'default',
  label = 'Loading...',
}: LoadingOverlayProps) => {
  return (
    <div className={cn('relative overflow-hidden rounded-3xl', className)}>
      {children}
      {isLoading && (
        <div className={cn(
          'absolute inset-0 flex items-center justify-center z-20 transition-all duration-300',
          backdrop && 'bg-background/60 dark:bg-zinc-950/60',
          blur && 'backdrop-blur-xl'
        )}>
          {spinner || (
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-rose-500/10 flex flex-col items-center gap-3">
              <LoadingSpinner
                variant={variant}
                size={size}
                label={label}
                showLabel
                overlay={false}
                className={spinnerClassName}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// =============================================
// 3. SKELETON LOADING SPINNER
// =============================================

export const SkeletonSpinner = ({
  className,
  count = 3,
  size = 'default',
}: {
  className?: string;
  count?: number;
  size?: LoadingSpinnerProps['size'];
}) => {
  const sizeClasses = sizeMap[size];

  return (
    <div className={cn('flex flex-col gap-3 p-4 rounded-3xl bg-white/40 dark:bg-zinc-950/40 backdrop-blur-xl border border-white/10 shadow-sm', className)}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-3.5">
          <div className={cn(
            'rounded-2xl bg-rose-500/10 border border-rose-500/20 animate-pulse',
            sizeClasses.container
          )} />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted/80 rounded-xl animate-pulse w-3/4 shadow-inner" />
            <div className="h-3 bg-muted/60 rounded-lg animate-pulse w-1/2 shadow-inner" />
          </div>
        </div>
      ))}
    </div>
  );
};

// =============================================
// 4. EXPORTS
// =============================================

export default LoadingSpinner;