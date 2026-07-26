import React from 'react';
import { cn } from '@/lib/utils/cn';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'card' | 'avatar' | 'text' | 'button' | 'image' | 'badge';
  animation?: 'pulse' | 'wave' | 'none';
  width?: string | number;
  height?: string | number;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      className,
      variant = 'default',
      animation = 'pulse',
      width,
      height,
      rounded = 'md',
      children,
      ...props
    },
    ref
  ) => {
    // Base styles
    const baseStyles = 'bg-muted/70 dark:bg-muted/40 relative overflow-hidden';

    // Variant styles
    const variantStyles = {
      default: '',
      card: 'rounded-xl aspect-video',
      avatar: 'rounded-full aspect-square',
      text: 'h-4 rounded-md',
      button: 'rounded-lg h-10',
      image: 'rounded-lg aspect-video',
      badge: 'rounded-full h-5 w-16',
    };

    // Animation styles
    const animationStyles = {
      pulse: 'animate-pulse',
      wave: 'relative before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent dark:before:via-white/10',
      none: '',
    };

    // Rounded styles
    const roundedStyles = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    };

    // Width and height styles
    const sizeStyles = {
      width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
      height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
    };

    const classes = cn(
      baseStyles,
      variantStyles[variant],
      animationStyles[animation],
      roundedStyles[rounded],
      className
    );

    return (
      <div
        ref={ref}
        className={classes}
        style={{
          ...sizeStyles,
          ...props.style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Skeleton.displayName = 'Skeleton';

// Sub-components for specific use cases

export const SkeletonText = ({
  lines = 1,
  className,
  ...props
}: { lines?: number } & Omit<SkeletonProps, 'variant'>) => {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 && lines > 1 ? '75%' : '100%'}
          {...props}
        />
      ))}
    </div>
  );
};

export const SkeletonCard = (props: Omit<SkeletonProps, 'variant'>) => {
  return (
    <div className="space-y-3">
      <Skeleton variant="card" {...props} />
      <SkeletonText lines={3} />
      <Skeleton variant="button" width="100%" />
    </div>
  );
};

export const SkeletonAvatar = (props: Omit<SkeletonProps, 'variant'>) => {
  return <Skeleton variant="avatar" {...props} />;
};

export const SkeletonButton = (props: Omit<SkeletonProps, 'variant'>) => {
  return <Skeleton variant="button" {...props} />;
};

export const SkeletonImage = (props: Omit<SkeletonProps, 'variant'>) => {
  return <Skeleton variant="image" {...props} />;
};

export const SkeletonBadge = (props: Omit<SkeletonProps, 'variant'>) => {
  return <Skeleton variant="badge" {...props} />;
};

// Job listing skeleton
export const JobCardSkeleton = () => {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonText lines={2} className="max-w-[70%]" />
        </div>
        <Skeleton variant="avatar" className="w-10 h-10" />
      </div>
      <div className="flex gap-2">
        <SkeletonBadge className="w-16" />
        <SkeletonBadge className="w-20" />
        <SkeletonBadge className="w-14" />
      </div>
      <div className="flex justify-between items-center pt-2">
        <SkeletonText lines={1} className="max-w-[30%]" />
        <SkeletonButton className="w-24" />
      </div>
    </div>
  );
};

// Hero section skeleton
export const HeroSkeleton = () => {
  return (
    <div className="py-20 md:py-28">
      <div className="container mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6">
          <SkeletonBadge className="w-40 h-6" />
        </div>
        <div className="max-w-3xl mx-auto space-y-4">
          <SkeletonText lines={3} className="max-w-[80%] mx-auto" />
          <SkeletonText lines={2} className="max-w-[60%] mx-auto" />
        </div>
        <div className="max-w-2xl mx-auto mt-8">
          <Skeleton variant="button" className="h-12 w-full max-w-md mx-auto" />
        </div>
      </div>
    </div>
  );
};

// Profile skeleton
export const ProfileSkeleton = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton variant="avatar" className="w-16 h-16" />
        <div className="flex-1">
          <SkeletonText lines={2} className="max-w-[60%]" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <SkeletonText lines={2} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Skeleton;