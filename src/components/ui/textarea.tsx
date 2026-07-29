'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. TYPES
// =============================================

// ✅ FIXED: Define specific types instead of using any
type TextareaVariant = 'default' | 'outline' | 'ghost' | 'filled' | 'premium';
type TextareaSize = 'sm' | 'default' | 'lg';
type TextareaRounded = 'none' | 'sm' | 'default' | 'lg' | 'full';
type TextareaState = 'default' | 'error' | 'success' | 'warning';

// =============================================
// 2. TEXTAREA COMPONENT
// =============================================

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TextareaVariant;
  size?: TextareaSize;
  rounded?: TextareaRounded;
  state?: TextareaState;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  label?: string;
  helper?: string;
  error?: string;
  success?: string;
  required?: boolean;
  autoResize?: boolean;
  maxRows?: number;
  minRows?: number;
  charCount?: boolean;
  maxChars?: number;
  wordCount?: boolean;
  maxWords?: number;
}

// ✅ FIXED: Helper function to safely get variant styles
const getVariantStyles = (variant: TextareaVariant): string => {
  const variantStyles: Record<TextareaVariant, string> = {
    default:
      'bg-card/40 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] hover:border-primary/40 focus:bg-card/60',
    outline:
      'bg-transparent backdrop-blur-md border-2 border-white/20 dark:border-white/10 hover:border-primary/40 focus:border-primary/60 focus:bg-white/5',
    ghost:
      'bg-transparent border-transparent hover:bg-white/10 dark:hover:bg-white/5 focus:bg-white/10 dark:focus:bg-white/5 focus:border-primary/30',
    filled:
      'bg-muted/50 backdrop-blur-2xl border-transparent hover:bg-muted/70 focus:bg-background/60 focus:border-primary/40',
    premium:
      'bg-gradient-to-br from-white/10 to-white/5 dark:from-white/5 dark:to-transparent backdrop-blur-2xl border border-white/30 dark:border-white/10 shadow-lg hover:shadow-xl hover:border-primary/40 focus:border-primary/50',
  };
  return variantStyles[variant] || variantStyles.default;
};

// ✅ FIXED: Helper function to safely get size styles
const getSizeStyles = (size: TextareaSize): string => {
  const sizeStyles: Record<TextareaSize, string> = {
    sm: 'text-xs px-3 py-2 min-h-[60px]',
    default: 'text-sm px-4 py-3 min-h-[80px]',
    lg: 'text-base px-5 py-4 min-h-[100px]',
  };
  return sizeStyles[size] || sizeStyles.default;
};

// ✅ FIXED: Helper function to safely get rounded styles
const getRoundedStyles = (rounded: TextareaRounded): string => {
  const roundedStyles: Record<TextareaRounded, string> = {
    none: 'rounded-none',
    sm: 'rounded-md',
    default: 'rounded-xl',
    lg: 'rounded-2xl',
    full: 'rounded-[2rem]',
  };
  return roundedStyles[rounded] || roundedStyles.default;
};

// ✅ FIXED: Helper function to safely get state styles
const getStateStyles = (state: TextareaState): string => {
  const stateStyles: Record<TextareaState, string> = {
    default: 'focus-visible:shadow-[0_0_15px_rgba(59,130,246,0.15)] focus-visible:border-primary/50',
    error:
      'border-destructive/50 bg-destructive/5 focus-visible:border-destructive focus-visible:shadow-[0_0_15px_rgba(239,68,68,0.2)]',
    success:
      'border-emerald-500/50 bg-emerald-500/5 focus-visible:border-emerald-500 focus-visible:shadow-[0_0_15px_rgba(16,185,129,0.2)]',
    warning:
      'border-amber-500/50 bg-amber-500/5 focus-visible:border-amber-500 focus-visible:shadow-[0_0_15px_rgba(245,158,11,0.2)]',
  };
  return stateStyles[state] || stateStyles.default;
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      rounded = 'default',
      state = 'default',
      icon,
      iconPosition = 'left',
      label,
      helper,
      error,
      success,
      required = false,
      autoResize = false,
      maxRows = 10,
      minRows = 2,
      charCount = false,
      maxChars,
      wordCount = false,
      maxWords,
      rows = 4,
      disabled,
      id,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState<string>((value as string) || '');
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const combinedRef = ref || textareaRef;

    // Auto resize
    useEffect(() => {
      if (!autoResize || !combinedRef) return;

      const textarea = typeof combinedRef === 'function' ? null : combinedRef.current;
      if (!textarea) return;

      const resize = () => {
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        const maxHeight = maxRows * 24; // Approximate row height
        textarea.style.height = Math.min(scrollHeight, maxHeight) + 'px';
      };

      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }, [internalValue, autoResize, maxRows, combinedRef]);

    // Handle internal value for uncontrolled mode
    useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value as string);
      }
    }, [value]);

    // Handle change
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;

      // Character limit
      if (maxChars && newValue.length > maxChars) {
        return;
      }

      // Word limit
      if (maxWords) {
        const words = newValue.trim().split(/\s+/).filter(Boolean).length;
        if (words > maxWords) {
          return;
        }
      }

      setInternalValue(newValue);
      onChange?.(e);
    };

    // Determine input state
    const inputState = error ? 'error' : success ? 'success' : state;

    // Get word count
    const getWordCount = (text: string) => {
      return text.trim().split(/\s+/).filter(Boolean).length;
    };

    // ✅ FIXED: Use helper functions
    const variantClass = getVariantStyles(variant as TextareaVariant);
    const sizeClass = getSizeStyles(size as TextareaSize);
    const roundedClass = getRoundedStyles(rounded as TextareaRounded);
    const stateClass = getStateStyles(inputState as TextareaState);

    // Padding for icon
    const iconPadding = icon ? (iconPosition === 'left' ? 'pl-11' : 'pr-11') : '';

    // Generate unique ID
    const inputId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const charCountValue = internalValue.length;

    // Render char/word count
    const renderCount = () => {
      if (!charCount && !wordCount) return null;

      const counts = [];
      if (charCount) {
        counts.push(`${charCountValue}${maxChars ? `/${maxChars}` : ''} chars`);
      }
      if (wordCount) {
        counts.push(`${getWordCount(internalValue)}${maxWords ? `/${maxWords}` : ''} words`);
      }

      return (
        <div className="text-[11px] font-medium text-muted-foreground/70 bg-white/5 dark:bg-black/20 px-2 py-0.5 rounded-full backdrop-blur-md border border-white/10">
          {counts.join(' • ')}
        </div>
      );
    };

    return (
      <div className="w-full space-y-1.5 flex flex-col">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-semibold text-foreground/90 inline-flex items-center gap-1 drop-shadow-sm',
              required && 'after:content-["*"] after:text-destructive after:ml-0.5'
            )}
          >
            {label}
          </label>
        )}

        {/* Textarea wrapper */}
        <div className="relative group flex-1">
          {/* Specular Highlight Overlay (Glass Effect) */}
          <div className="absolute inset-0 rounded-[inherit] pointer-events-none bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Left icon */}
          {icon && iconPosition === 'left' && (
            <div className="absolute left-4 top-3.5 text-muted-foreground/70 pointer-events-none transition-colors group-focus-within:text-primary">
              {icon}
            </div>
          )}

          {/* Main textarea */}
          <textarea
            ref={combinedRef as any}
            id={inputId}
            rows={rows}
            disabled={disabled}
            value={internalValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'flex w-full text-foreground transition-all duration-300 ease-out',
              'placeholder:text-muted-foreground/50',
              'focus-visible:outline-none',
              'disabled:cursor-not-allowed disabled:opacity-50',
              'resize-y scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent',
              variantClass,
              sizeClass,
              roundedClass,
              stateClass,
              iconPadding,
              className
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

          {/* Right icon */}
          {icon && iconPosition === 'right' && (
            <div className="absolute right-4 top-3.5 text-muted-foreground/70 pointer-events-none transition-colors group-focus-within:text-primary">
              {icon}
            </div>
          )}
        </div>

        {/* Bottom Bar: Helpers & Counters */}
        <div className="flex items-start justify-between gap-4 mt-1">
          <div className="flex-1 space-y-1">
            {helper && !error && !success && (
              <p id={`${inputId}-helper`} className="text-xs text-muted-foreground/80 font-medium">
                {helper}
              </p>
            )}
            {error && (
              <p id={`${inputId}-error`} className="text-xs text-destructive font-medium flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 4V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="7" cy="10" r="0.5" fill="currentColor" />
                </svg>
                {error}
              </p>
            )}
            {success && (
              <p id={`${inputId}-success`} className="text-xs text-emerald-500 font-medium flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.6667 3.5L5.25 9.91667L2.33333 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {success}
              </p>
            )}
          </div>
          {/* Counters push to right */}
          <div className="flex-shrink-0">{renderCount()}</div>
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// =============================================
// 3. CODE TEXTAREA
// =============================================

export interface CodeTextareaProps extends TextareaProps {
  language?: 'javascript' | 'typescript' | 'python' | 'html' | 'css' | 'json' | 'plain';
  lineNumbers?: boolean;
}

export const CodeTextarea = React.forwardRef<HTMLTextAreaElement, CodeTextareaProps>(
  ({ className, language = 'plain', lineNumbers = true, ...props }, ref) => {
    return (
      <div className="relative group overflow-hidden rounded-xl border border-white/20 dark:border-white/10 shadow-lg backdrop-blur-xl bg-card/40 dark:bg-black/30 transition-all focus-within:border-primary/50 focus-within:shadow-[0_0_20px_rgba(59,130,246,0.15)]">
        {lineNumbers && (
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-black/10 dark:bg-white/5 border-r border-white/10 pointer-events-none select-none z-10">
            <div className="py-3 px-2 text-[11px] text-muted-foreground/60 text-right font-mono leading-relaxed">
              {Array.from({ length: (props.rows || 4) + 5 }).map((_, i) => (
                <div key={i + 1}>{i + 1}</div>
              ))}
            </div>
          </div>
        )}
        <Textarea
          ref={ref}
          variant="ghost"
          rounded="none"
          className={cn(
            'font-mono text-[13px] leading-relaxed',
            lineNumbers && 'pl-14',
            'border-none shadow-none focus-visible:shadow-none focus-visible:ring-0',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

CodeTextarea.displayName = 'CodeTextarea';

// =============================================
// 4. MARKDOWN TEXTAREA
// =============================================

export interface MarkdownTextareaProps extends TextareaProps {
  toolbar?: boolean;
  preview?: boolean;
}

export const MarkdownTextarea = React.forwardRef<HTMLTextAreaElement, MarkdownTextareaProps>(
  ({ className, toolbar = true, preview = false, ...props }, ref) => {
    const [showPreview, setShowPreview] = useState(preview);

    const IconButton = ({ title, children, onClick }: { title: string; children: React.ReactNode; onClick?: () => void }) => (
      <button
        type="button"
        onClick={onClick}
        className="p-1.5 rounded-lg text-muted-foreground/70 hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 transition-all focus:outline-none focus:ring-2 focus:ring-primary/50"
        title={title}
      >
        {children}
      </button>
    );

    return (
      <div className="flex flex-col rounded-xl border border-white/20 dark:border-white/10 bg-card/30 dark:bg-black/20 backdrop-blur-xl shadow-lg transition-all focus-within:border-primary/50 focus-within:shadow-[0_0_20px_rgba(59,130,246,0.15)] overflow-hidden">
        {/* Glass Toolbar */}
        {toolbar && (
          <div className="flex items-center gap-0.5 p-1.5 bg-white/5 dark:bg-white/5 border-b border-white/10 backdrop-blur-md">
            <IconButton title="Bold">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
              </svg>
            </IconButton>
            <IconButton title="Italic">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 4h4M14 4l-4 16M18 20h-4" />
              </svg>
            </IconButton>
            <IconButton title="Link">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 010 5.656l-4 4a4 4 0 01-5.656 0 4 4 0 010-5.656L7.5 12.5" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.172 13.828a4 4 0 010-5.656l4-4a4 4 0 015.656 0 4 4 0 010 5.656L16.5 11.5" />
              </svg>
            </IconButton>
            <IconButton title="Image">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </IconButton>
            <div className="w-px h-5 mx-1 bg-white/10 dark:bg-white/10" />
            <IconButton title="Bullet List">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </IconButton>
            <IconButton title="Numbered List">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 6h14M7 12h14M7 18h14" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h1M3 12h1M3 18h1" />
              </svg>
            </IconButton>
            
            <div className="flex-1" />
            
            {/* Toggle Button */}
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className={cn(
                'px-3 py-1.5 rounded-md transition-all text-xs font-semibold shadow-sm',
                showPreview
                  ? 'bg-primary/90 text-primary-foreground hover:bg-primary shadow-primary/20'
                  : 'bg-white/5 border border-white/10 text-foreground hover:bg-white/10'
              )}
            >
              {showPreview ? 'Edit' : 'Preview'}
            </button>
          </div>
        )}

        {/* Textarea or Preview Body */}
        {showPreview ? (
          <div className="p-4 min-h-[120px] text-sm prose prose-sm dark:prose-invert max-w-none bg-transparent">
            <p className="text-muted-foreground/60 italic mt-0">Preview mode...</p>
          </div>
        ) : (
          <Textarea 
            ref={ref} 
            variant="ghost"
            rounded="none"
            className={cn('border-none shadow-none focus-visible:shadow-none focus-visible:ring-0', className)} 
            {...props} 
          />
        )}
      </div>
    );
  }
);

MarkdownTextarea.displayName = 'MarkdownTextarea';

// =============================================
// 5. EXPORTS
// =============================================

export default Textarea;