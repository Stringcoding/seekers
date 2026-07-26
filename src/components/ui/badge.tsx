import React from 'react';
import { cn } from '@/lib/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';

// Badge variants using class-variance-authority
const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-200 whitespace-nowrap select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:border-primary/30',
        secondary: 'bg-secondary text-secondary-foreground border border-secondary/20 hover:bg-secondary/80',
        outline: 'bg-transparent text-foreground border border-border hover:bg-muted/50',
        success: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:text-emerald-400 hover:bg-emerald-500/20',
        warning: 'bg-amber-500/10 text-amber-600 border border-amber-500/20 dark:text-amber-400 hover:bg-amber-500/20',
        destructive: 'bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20',
        info: 'bg-sky-500/10 text-sky-600 border border-sky-500/20 dark:text-sky-400 hover:bg-sky-500/20',
        premium: [
          'bg-gradient-to-r from-primary/20 via-primary/30 to-primary/20 text-primary border border-primary/30',
          'hover:from-primary/30 hover:via-primary/40 hover:to-primary/30 relative overflow-hidden',
          'before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:-translate-x-full hover:before:translate-x-full before:transition-transform before:duration-700',
        ],
        ghost: 'bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground',
        dot: 'bg-transparent text-foreground border border-border pl-1.5 hover:bg-muted/50',
      },
      size: {
        default: 'px-3 py-1 text-xs',
        sm: 'px-2 py-0.5 text-[10px]',
        lg: 'px-4 py-1.5 text-sm',
        xs: 'px-1.5 py-0.5 text-[8px]',
      },
      rounded: {
        full: 'rounded-full',
        md: 'rounded-md',
        none: 'rounded-none',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'full',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  dotColor?: string;
  removable?: boolean;
  onRemove?: () => void;
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      className,
      variant,
      size,
      rounded,
      children,
      dotColor,
      removable = false,
      onRemove,
      asChild = false,
      ...props
    },
    ref
  ) => {
    // Determine target wrapper element
    const Component = asChild ? Slot : 'div';

    return (
      <Component
        className={cn(badgeVariants({ variant, size, rounded, className }))}
        ref={ref}
        {...props}
      >
        {variant === 'dot' && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full flex-shrink-0',
              dotColor || 'bg-primary'
            )}
          />
        )}

        {children}

        {removable && onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="ml-0.5 p-0.5 rounded-full hover:bg-foreground/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
            aria-label="Remove badge"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 1L9 9M9 1L1 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </Component>
    );
  }
);

Badge.displayName = 'Badge';

export { badgeVariants };