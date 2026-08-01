// components/ui/switch.tsx

'use client';

import * as React from 'react';
import * as SwitchPrimitives from '@radix-ui/react-switch';
import { cn } from '@/lib/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X, Loader2 } from 'lucide-react';

// =============================================
// VARIANT CONFIGURATION
// =============================================

const switchVariants = cva(
  'peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:shadow-md',
  {
    variants: {
      variant: {
        default: 'data-[state=checked]:bg-primary data-[state=unchecked]:bg-input',
        success: 'data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-input',
        destructive: 'data-[state=checked]:bg-rose-500 data-[state=unchecked]:bg-input',
        warning: 'data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-input',
        info: 'data-[state=checked]:bg-sky-500 data-[state=unchecked]:bg-input',
        premium: 'data-[state=checked]:bg-gradient-to-r from-primary via-violet-600 to-indigo-600 data-[state=unchecked]:bg-input',
        ghost: 'data-[state=checked]:bg-primary/20 data-[state=unchecked]:bg-input/20',
      },
      size: {
        default: 'h-6 w-11',
        sm: 'h-5 w-9',
        lg: 'h-7 w-13',
        xl: 'h-8 w-15',
      },
      thumbSize: {
        default: 'h-5 w-5 data-[state=checked]:translate-x-5',
        sm: 'h-4 w-4 data-[state=checked]:translate-x-4',
        lg: 'h-6 w-6 data-[state=checked]:translate-x-6',
        xl: 'h-7 w-7 data-[state=checked]:translate-x-7',
      },
      rounded: {
        default: 'rounded-full',
        sm: 'rounded-md',
        lg: 'rounded-2xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'default',
    },
  }
);

// =============================================
// TYPES
// =============================================

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>,
    VariantProps<typeof switchVariants> {
  /** Custom label for the switch */
  label?: string;
  /** Description text below the switch */
  description?: string;
  /** Position of the label relative to the switch */
  labelPosition?: 'left' | 'right' | 'top' | 'bottom';
  /** Whether to show icons inside the switch */
  showIcons?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Custom checked icon */
  checkedIcon?: React.ReactNode;
  /** Custom unchecked icon */
  uncheckedIcon?: React.ReactNode;
  /** Error state */
  error?: string;
  /** Success state */
  success?: boolean;
  /** Helper text */
  helperText?: string;
  /** Custom class for label */
  labelClassName?: string;
  /** Custom class for description */
  descriptionClassName?: string;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface SwitchIconProps {
  checked: boolean;
  checkedIcon?: React.ReactNode;
  uncheckedIcon?: React.ReactNode;
  size?: 'default' | 'sm' | 'lg' | 'xl' | null; // ✅ Fixed: Added null to type
}

function SwitchIcon({ checked, checkedIcon, uncheckedIcon, size = 'default' }: SwitchIconProps) {
  const iconSize = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  
  if (checked && checkedIcon) {
    return <span className={cn('text-white flex-shrink-0', iconSize)}>{checkedIcon}</span>;
  }
  
  if (!checked && uncheckedIcon) {
    return <span className={cn('text-muted-foreground/70 flex-shrink-0', iconSize)}>{uncheckedIcon}</span>;
  }
  
  if (checked) {
    return <Check className={cn('text-white flex-shrink-0', iconSize)} />;
  }
  
  return <X className={cn('text-muted-foreground/50 flex-shrink-0', iconSize)} />;
}

// =============================================
// MAIN COMPONENT
// =============================================

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  SwitchProps
>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      rounded = 'default',
      thumbSize,
      label,
      description,
      labelPosition = 'left',
      showIcons = true,
      loading = false,
      checked = false,
      defaultChecked,
      onCheckedChange,
      checkedIcon,
      uncheckedIcon,
      error,
      success,
      helperText,
      labelClassName,
      descriptionClassName,
      disabled,
      ...props
    },
    ref
  ) => {
    const [internalChecked, setInternalChecked] = React.useState(
      defaultChecked || checked || false
    );

    const isChecked = checked !== undefined ? checked : internalChecked;
    const isDisabled = disabled || loading;

    const handleCheckedChange = (newChecked: boolean) => {
      if (loading || disabled) return;
      
      if (checked === undefined) {
        setInternalChecked(newChecked);
      }
      
      onCheckedChange?.(newChecked);
    };

    // Determine thumb size if not explicitly provided
    const getThumbSize = () => {
      if (thumbSize) return thumbSize;
      switch (size) {
        case 'sm': return 'sm';
        case 'lg': return 'lg';
        case 'xl': return 'xl';
        default: return 'default';
      }
    };

    const renderSwitch = () => (
      <div className="relative flex-shrink-0">
        <SwitchPrimitives.Root
          ref={ref}
          checked={isChecked}
          onCheckedChange={handleCheckedChange}
          disabled={isDisabled}
          className={cn(
            switchVariants({ variant, size, rounded }),
            error && 'data-[state=unchecked]:border-rose-500 data-[state=unchecked]:ring-2 data-[state=unchecked]:ring-rose-500/20',
            success && 'data-[state=unchecked]:border-emerald-500 data-[state=unchecked]:ring-2 data-[state=unchecked]:ring-emerald-500/20',
            className
          )}
          {...props}
        >
          {/* Loading Spinner */}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            </div>
          )}

          {/* Thumb */}
          <SwitchPrimitives.Thumb
            className={cn(
              'pointer-events-none block rounded-full bg-white shadow-lg ring-0 transition-transform duration-200',
              switchVariants({ thumbSize: getThumbSize() }),
              loading && 'opacity-0'
            )}
          >
            {/* Icons inside thumb */}
            {showIcons && !loading && (
              <div className="flex items-center justify-center h-full w-full">
                <SwitchIcon 
                  checked={isChecked} 
                  checkedIcon={checkedIcon}
                  uncheckedIcon={uncheckedIcon}
                  size={size} // ✅ Now passes the correct type
                />
              </div>
            )}
          </SwitchPrimitives.Thumb>

          {/* Glow effect when checked */}
          {isChecked && (
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-sm animate-pulse" />
          )}
        </SwitchPrimitives.Root>
      </div>
    );

    // If no label, description, or helper text, return just the switch
    if (!label && !description && !helperText && !error) {
      return renderSwitch();
    }

    // Determine label position classes
    const getLabelPositionClasses = () => {
      switch (labelPosition) {
        case 'left':
          return 'flex-row items-center gap-3';
        case 'right':
          return 'flex-row-reverse items-center gap-3';
        case 'top':
          return 'flex-col items-start gap-1.5';
        case 'bottom':
          return 'flex-col-reverse items-start gap-1.5';
        default:
          return 'flex-row items-center gap-3';
      }
    };

    return (
      <div className="space-y-1.5">
        <div className={cn('flex', getLabelPositionClasses())}>
          {renderSwitch()}
          
          <div className={cn(
            'flex-1 min-w-0',
            labelPosition === 'left' && 'text-right',
            labelPosition === 'right' && 'text-left'
          )}>
            {label && (
              <label className={cn(
                'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                isDisabled && 'opacity-70',
                error && 'text-destructive',
                labelClassName
              )}>
                {label}
              </label>
            )}
            
            {description && (
              <p className={cn(
                'text-xs text-muted-foreground mt-0.5',
                isDisabled && 'opacity-70',
                descriptionClassName
              )}>
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Helper Text / Error */}
        {(helperText || error) && (
          <p className={cn(
            'text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
            isDisabled && 'opacity-70'
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Switch.displayName = SwitchPrimitives.Root.displayName;

// =============================================
// EXPORTS
// =============================================

export { Switch, switchVariants };
export default Switch;