import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-medium select-none transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: [
          'bg-primary text-primary-foreground shadow-xs',
          'hover:bg-primary/90 hover:shadow-md hover:shadow-primary/10',
          'active:bg-primary/95',
        ],
        secondary: [
          'bg-secondary text-secondary-foreground shadow-xs',
          'hover:bg-secondary/80 hover:shadow-md',
          'active:bg-secondary/90',
        ],
        outline: [
          'border border-input bg-background text-foreground shadow-2xs',
          'hover:bg-accent hover:text-accent-foreground hover:border-accent',
          'active:bg-accent/80',
        ],
        ghost: [
          'text-foreground',
          'hover:bg-accent hover:text-accent-foreground',
          'active:bg-accent/80',
        ],
        destructive: [
          'bg-destructive text-destructive-foreground shadow-xs',
          'hover:bg-destructive/90 hover:shadow-md hover:shadow-destructive/10',
          'active:bg-destructive/95',
        ],
        link: [
          'text-primary underline-offset-4 font-normal p-0 h-auto',
          'hover:underline active:opacity-80',
        ],
        premium: [
          'relative overflow-hidden bg-gradient-to-r from-primary via-violet-600 to-indigo-600 text-white shadow-md',
          'hover:shadow-lg hover:shadow-primary/25 hover:brightness-110',
          'before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:-translate-x-full hover:before:translate-x-full before:transition-transform before:duration-700',
        ],
        success: [
          'bg-emerald-600 text-white shadow-xs',
          'hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20',
          'active:bg-emerald-800',
        ],
        warning: [
          'bg-amber-500 text-white shadow-xs',
          'hover:bg-amber-600 hover:shadow-md hover:shadow-amber-500/20',
          'active:bg-amber-700',
        ],
        info: [
          'bg-sky-500 text-white shadow-xs',
          'hover:bg-sky-600 hover:shadow-md hover:shadow-sky-500/20',
          'active:bg-sky-700',
        ],
      },
      size: {
        xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
        sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
        default: 'h-10 px-4 py-2 gap-2 text-sm rounded-lg',
        lg: 'h-11 px-6 text-base gap-2.5 rounded-xl',
        xl: 'h-13 px-8 text-lg gap-3 rounded-xl font-semibold',
        iconXs: 'h-7 w-7 p-0 rounded-md',
        iconSm: 'h-8 w-8 p-0 rounded-md',
        icon: 'h-10 w-10 p-0 rounded-lg',
        iconLg: 'h-11 w-11 p-0 rounded-xl',
      },
      rounded: {
        default: '',
        none: 'rounded-none',
        sm: 'rounded-md',
        lg: 'rounded-xl',
        full: 'rounded-full',
      },
      width: {
        auto: 'w-auto',
        full: 'w-full',
        fit: 'w-fit',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'default',
      width: 'auto',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      rounded,
      width,
      loading = false,
      loadingText,
      disabled,
      children,
      icon,
      iconPosition = 'left',
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';

    const LoadingSpinner = () => (
      <svg
        className="animate-spin h-4 w-4 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    // When asChild is used, pass children directly to let Slot merge components
    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, rounded, width, className }))}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    const renderContent = () => {
      if (loading) {
        return (
          <>
            <LoadingSpinner />
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        );
      }

      return (
        <>
          {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
          {children}
          {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
        </>
      );
    };

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, rounded, width, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {renderContent()}
      </Comp>
    );
  }
);

Button.displayName = 'Button';

export { buttonVariants };
export default Button;