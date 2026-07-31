// src/components/ui/label.tsx

'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const labelVariants = cva(
  'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  {
    variants: {
      variant: {
        default: 'text-foreground',
        muted: 'text-muted-foreground',
        primary: 'text-primary',
        destructive: 'text-destructive',
        success: 'text-emerald-600 dark:text-emerald-400',
        warning: 'text-amber-600 dark:text-amber-400',
      },
      size: {
        default: 'text-sm',
        xs: 'text-xs',
        sm: 'text-sm',
        lg: 'text-base',
        xl: 'text-lg',
      },
      weight: {
        normal: 'font-normal',
        medium: 'font-medium',
        semibold: 'font-semibold',
        bold: 'font-bold',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      weight: 'medium',
    },
  }
);

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  error?: string;
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ 
  className, 
  variant, 
  size, 
  weight,
  required = false,
  optional = false,
  helperText,
  error,
  children,
  ...props 
}, ref) => {
  const [showHelper, setShowHelper] = React.useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <LabelPrimitive.Root
          ref={ref}
          className={cn(labelVariants({ variant, size, weight, className }))}
          {...props}
        >
          {children}
          {required && (
            <span className="text-destructive ml-0.5" aria-hidden="true">*</span>
          )}
          {optional && (
            <span className="text-muted-foreground text-[10px] font-normal ml-1">
              (optional)
            </span>
          )}
        </LabelPrimitive.Root>
        
        {helperText && (
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setShowHelper(!showHelper)}
            aria-label="Toggle helper text"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <path d="M12 17h.01" />
            </svg>
          </button>
        )}
      </div>

      {/* Helper Text */}
      {helperText && showHelper && (
        <p className="text-xs text-muted-foreground animate-in slide-in-from-top-1 duration-200">
          {helperText}
        </p>
      )}

      {/* Error Message */}
      {error && (
        <p className="text-xs text-destructive animate-in slide-in-from-top-1 duration-200 flex items-center gap-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
});

Label.displayName = LabelPrimitive.Root.displayName;

export { Label, labelVariants };