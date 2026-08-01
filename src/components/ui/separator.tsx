// components/ui/separator.tsx

'use client';

import * as React from 'react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '@/lib/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';

// =============================================
// VARIANT CONFIGURATION
// =============================================

const separatorVariants = cva(
  'shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-border',
        muted: 'bg-muted/30',
        light: 'bg-border/30',
        subtle: 'bg-muted/20',
        primary: 'bg-primary/20',
        accent: 'bg-accent/20',
        gradient: 'bg-gradient-to-r from-transparent via-primary/30 to-transparent',
        gradientVertical: 'bg-gradient-to-b from-transparent via-primary/30 to-transparent',
        dashed: 'border-t-2 border-dashed border-border/50 bg-transparent',
        dotted: 'border-t-2 border-dotted border-border/50 bg-transparent',
      },
      thickness: {
        default: 'h-[1px] w-full',
        sm: 'h-[1px] w-full',
        md: 'h-[2px] w-full',
        lg: 'h-[3px] w-full',
        xl: 'h-[4px] w-full',
        verticalDefault: 'w-[1px] h-full',
        verticalSm: 'w-[1px] h-full',
        verticalMd: 'w-[2px] h-full',
        verticalLg: 'w-[3px] h-full',
        verticalXl: 'w-[4px] h-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      thickness: 'default',
    },
  }
);

// =============================================
// TYPES
// =============================================

export interface SeparatorProps
  extends React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>,
    VariantProps<typeof separatorVariants> {
  /** Custom label to display on the separator */
  label?: string;
  /** Position of the label */
  labelPosition?: 'left' | 'center' | 'right';
  /** Whether the separator should animate on appear */
  animated?: boolean;
  /** Custom icon to display with label */
  icon?: React.ReactNode;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface AnimatedSeparatorProps {
  children: React.ReactNode;
  variant?: 'default' | 'light' | 'gradient' | 'dashed' | 'dotted' | 'primary' | 'subtle' | 'muted' | 'accent' | 'gradientVertical' | null;
}

function AnimatedSeparator({ children, variant = 'default' }: AnimatedSeparatorProps) {
  return (
    <div className="relative overflow-hidden">
      <div className={cn(
        "absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse",
        variant === 'gradient' && "from-transparent via-primary/40 to-transparent"
      )} />
      {children}
    </div>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

const Separator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  SeparatorProps
>(
  (
    {
      className,
      orientation = 'horizontal',
      decorative = true,
      variant = 'default',
      thickness = 'default',
      label,
      labelPosition = 'center',
      animated = false,
      icon,
      ...props
    },
    ref
  ) => {
    // Determine the correct thickness based on orientation
    const getThickness = () => {
      if (orientation === 'horizontal') {
        return thickness === 'verticalDefault' || thickness === 'verticalSm' || 
               thickness === 'verticalMd' || thickness === 'verticalLg' || 
               thickness === 'verticalXl' ? 'default' : thickness;
      }
      return thickness === 'default' || thickness === 'sm' || thickness === 'md' || 
             thickness === 'lg' || thickness === 'xl' ? 'verticalDefault' : thickness;
    };

    // If label is provided, render with label
    if (label) {
      const labelElement = (
        <div className="flex items-center gap-3">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            {label}
          </span>
          {icon && <span className="text-muted-foreground">{icon}</span>}
        </div>
      );

      return (
        <div className={cn(
          'flex items-center gap-4 w-full',
          orientation === 'vertical' && 'flex-col h-full'
        )}>
          {labelPosition === 'left' && labelElement}
          
          <div className={cn(
            'flex-1',
            orientation === 'horizontal' ? 'w-full' : 'h-full'
          )}>
            <SeparatorPrimitive.Root
              ref={ref}
              decorative={decorative}
              orientation={orientation}
              className={cn(
                separatorVariants({ 
                  variant: variant === 'gradient' || variant === 'gradientVertical' ? 'default' : variant, 
                  thickness: getThickness() 
                }),
                className
              )}
              {...props}
            />
          </div>

          {labelPosition === 'center' && labelElement}
          
          {labelPosition === 'right' && labelElement}
        </div>
      );
    }

    // Base separator without label
    const separatorElement = (
      <SeparatorPrimitive.Root
        ref={ref}
        decorative={decorative}
        orientation={orientation}
        className={cn(
          separatorVariants({ variant, thickness: getThickness() }),
          // Additional styles for specific variants
          (variant === 'gradient' || variant === 'gradientVertical') && 'bg-gradient-to-r',
          variant === 'dashed' && 'border-dashed',
          variant === 'dotted' && 'border-dotted',
          className
        )}
        {...props}
      />
    );

    // Wrap with animation if enabled
    if (animated) {
      return (
        <AnimatedSeparator variant={variant}>
          {separatorElement}
        </AnimatedSeparator>
      );
    }

    return separatorElement;
  }
);

Separator.displayName = SeparatorPrimitive.Root.displayName;

// =============================================
// EXPORTS
// =============================================

export { Separator, separatorVariants };
export default Separator;