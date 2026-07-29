import React from 'react';
import { cn } from '@/lib/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';

// ✅ FIXED: Combine all base classes into a single string
const inputVariants = cva(
  [
    'flex w-full rounded-lg border bg-background text-foreground transition-all duration-200',
    'file:border-0 file:bg-transparent file:text-sm file:font-medium',
    'placeholder:text-muted-foreground/70',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'read-only:cursor-default',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'border-input hover:border-primary/30 focus:border-primary',
        ghost: 'border-transparent bg-muted/30 hover:bg-muted/50 focus:border-primary',
        outline: 'border-primary/20 hover:border-primary/40 focus:border-primary',
        filled: 'border-transparent bg-muted hover:bg-muted/80 focus:bg-background focus:border-primary',
        premium: 'border-2 bg-background hover:border-primary/30 focus:border-primary focus:shadow-lg focus:shadow-primary/10',
        error: 'border-destructive focus:border-destructive focus:ring-destructive/20',
        success: 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20',
      },
      size: {
        default: 'h-10 px-3 py-2 text-sm',
        sm: 'h-8 px-2 py-1 text-xs',
        lg: 'h-12 px-4 py-3 text-base',
        xl: 'h-14 px-5 py-4 text-lg',
      },
      rounded: {
        default: 'rounded-lg',
        full: 'rounded-full',
        sm: 'rounded-md',
        none: 'rounded-none',
      },
      state: {
        default: '',
        error: '',
        success: '',
        warning: '',
        disabled: '',
      },
    },
    compoundVariants: [
      {
        variant: 'error',
        state: 'error',
        className: 'border-destructive focus:border-destructive focus:ring-destructive/20',
      },
      {
        variant: 'success',
        state: 'success',
        className: 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20',
      },
      {
        state: 'disabled',
        className: 'opacity-50 cursor-not-allowed',
      },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'default',
      state: 'default',
    },
  }
);

// ✅ FIXED: Omit conflicting properties from InputHTMLAttributes
export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  clearable?: boolean;
  onClear?: () => void;
  error?: string;
  success?: string;
  label?: string;
  helper?: string;
  required?: boolean;
  size?: 'default' | 'sm' | 'lg' | 'xl';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      size,
      rounded,
      state,
      type = 'text',
      icon,
      iconPosition = 'left',
      loading = false,
      clearable = false,
      onClear,
      error,
      success,
      label,
      helper,
      required = false,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    // React's hook creates a deterministic ID across SSR and Client hydration
    const reactId = React.useId();
    const inputId = id || reactId;

    // Determine input state based on error/success props
    const inputState = error ? 'error' : success ? 'success' : state || 'default';

    // Determine variant based on error/success props
    const inputVariant = error ? 'error' : success ? 'success' : variant;

    // Loading spinner
    const LoadingSpinner = () => (
      <svg
        className="animate-spin h-4 w-4"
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

    // Clear button
    const ClearButton = () => (
      <button
        type="button"
        onClick={onClear}
        className="p-1 rounded-full hover:bg-muted transition-colors"
        aria-label="Clear input"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    );

    // Determine padding based on icon position
    const iconPadding = icon ? (iconPosition === 'left' ? 'pl-9' : 'pr-9') : '';
    const clearPadding = clearable ? (iconPosition === 'right' ? 'pr-16' : 'pr-9') : '';

    return (
      <div className="w-full space-y-1.5">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-medium text-foreground inline-flex items-center gap-1',
              required && 'after:content-["*"] after:text-destructive after:ml-0.5'
            )}
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Left icon */}
          {icon && iconPosition === 'left' && !loading && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </div>
          )}

          {/* Loading spinner (overrides icon) */}
          {loading && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <LoadingSpinner />
            </div>
          )}

          {/* Main input */}
          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled || loading}
            className={cn(
              inputVariants({
                variant: inputVariant,
                size,
                rounded,
                state: inputState,
                className: cn(iconPadding, clearPadding, className),
              })
            )}
            aria-invalid={!!error}
            aria-describedby={
              error
                ? `${inputId}-error`
                : success
                ? `${inputId}-success`
                : helper
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />

          {/* Clear button */}
          {clearable && !disabled && !loading && props.value && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <ClearButton />
            </div>
          )}

          {/* Right icon */}
          {icon && iconPosition === 'right' && !loading && !clearable && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </div>
          )}
        </div>

        {/* Helper text */}
        {helper && !error && !success && (
          <p id={`${inputId}-helper`} className="text-xs text-muted-foreground">
            {helper}
          </p>
        )}

        {/* Error message */}
        {error && (
          <p
            id={`${inputId}-error`}
            className="text-xs text-destructive flex items-center gap-1"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 4V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="7" cy="10" r="0.5" fill="currentColor" />
            </svg>
            {error}
          </p>
        )}

        {/* Success message */}
        {success && (
          <p
            id={`${inputId}-success`}
            className="text-xs text-emerald-500 flex items-center gap-1"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11.6667 3.5L5.25 9.91667L2.33333 7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {success}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Search input variant
export const SearchInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'icon'>
>((props, ref) => {
  return (
    <Input
      ref={ref}
      icon={
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M10.5 10.5L14 14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      }
      iconPosition="left"
      placeholder="Search..."
      {...props}
    />
  );
});

SearchInput.displayName = 'SearchInput';

// Email input variant
export const EmailInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'type'>
>((props, ref) => {
  return (
    <Input
      ref={ref}
      type="email"
      icon={
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 3L8 8L14 3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="1.5"
            y="2.5"
            width="13"
            height="11"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      }
      iconPosition="left"
      {...props}
    />
  );
});

EmailInput.displayName = 'EmailInput';

// Password input with toggle
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'type'>
>(({ ...props }, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <Input
      ref={ref}
      type={showPassword ? 'text' : 'password'}
      icon={
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 8C1 8 3.5 3 8 3C12.5 3 15 8 15 8C15 8 12.5 13 8 13C3.5 13 1 8 1 8Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 8C1 8 3.5 3 8 3C12.5 3 15 8 15 8C15 8 12.5 13 8 13C3.5 13 1 8 1 8Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M2 2L14 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      }
      iconPosition="right"
      {...props}
    />
  );
});

PasswordInput.displayName = 'PasswordInput';

export default Input;