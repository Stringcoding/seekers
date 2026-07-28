'use client';

import { useState } from 'react';
import {
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Shield,
  Users,
  ArrowRight,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface EmailSubscriptionProps {
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'hero';
  placeholder?: string;
  buttonText?: string;
  successMessage?: string;
  errorMessage?: string;
  onSubscribe?: (email: string) => Promise<any>;
  onSuccess?: () => void;
  onError?: (error: string) => void;
  loading?: boolean;
  disabled?: boolean;
  showPrivacyNotice?: boolean;
  privacyNotice?: string;
  showBenefits?: boolean;
  benefits?: string[];
  showSocialProof?: boolean;
  socialProof?: {
    count: number;
    label: string;
  };
  size?: 'sm' | 'default' | 'lg';
  rounded?: 'none' | 'sm' | 'default' | 'lg' | 'xl' | 'full';
  autoFocus?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const SIZE_STYLES = {
  sm: 'h-9 text-xs',
  default: 'h-11 text-sm',
  lg: 'h-13 text-base',
};

const ROUNDED_STYLES = {
  none: 'rounded-none',
  sm: 'rounded-lg',
  default: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-3xl',
  full: 'rounded-full',
};

const VARIANT_STYLES = {
  default: 'bg-background/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-xl shadow-black/5',
  compact: 'bg-muted/50 dark:bg-slate-900/50 backdrop-blur-md border border-border/60 shadow-md',
  minimal: 'bg-transparent border-0 shadow-none',
  hero: 'bg-background/70 dark:bg-slate-950/70 backdrop-blur-2xl border-2 border-white/30 dark:border-white/15 shadow-2xl shadow-primary/10',
};

// =============================================
// COMPONENT
// =============================================

export const EmailSubscription = ({
  className,
  variant = 'default',
  placeholder = 'Enter your email address',
  buttonText = 'Subscribe',
  successMessage = 'Thanks for subscribing! Check your email for confirmation.',
  errorMessage = 'Something went wrong. Please try again.',
  onSubscribe,
  onSuccess,
  onError,
  loading: initialLoading = false,
  disabled = false,
  showPrivacyNotice = true,
  privacyNotice = 'We respect your privacy. Unsubscribe at any time.',
  showBenefits = true,
  benefits = [
    'Weekly AI job updates',
    'Exclusive opportunities',
    'Industry insights',
  ],
  showSocialProof = true,
  socialProof = {
    count: 10000,
    label: 'subscribers',
  },
  size = 'default',
  rounded = 'xl',
  autoFocus = false,
}: EmailSubscriptionProps) => {
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(initialLoading);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Validate email
  const validateEmail = (emailVal: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      // Check if email already exists
      const { data: existing, error: checkError } = await supabase
        .from('subscribers')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        // If already subscribed but inactive, reactivate
        const { error: updateError } = await supabase
          .from('subscribers')
          .update({
            is_active: true,
            unsubscribed_at: null,
            subscribed_at: new Date().toISOString(),
          })
          .eq('email', email);

        if (updateError) throw updateError;
      } else {
        // Insert new subscriber
        const { error: insertError } = await supabase
          .from('subscribers')
          .insert({
            email: email,
            subscribed_at: new Date().toISOString(),
            is_active: true,
          });

        if (insertError) throw insertError;
      }

      // If custom onSubscribe is provided, use it
      if (onSubscribe) {
        await onSubscribe(email);
      }

      setIsSuccess(true);
      setEmail('');
      addSuccess(successMessage);
      onSuccess?.();

    } catch (err: any) {
      const msg = err.message || errorMessage;
      setError(msg);
      addError(msg);
      onError?.(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle blur
  const handleBlur = () => {
    setTouched(true);
    setIsFocused(false);
    if (email && !validateEmail(email)) {
      setError('Please enter a valid email address');
    } else {
      setError('');
    }
  };

  // Loading state
  if (initialLoading) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <Skeleton className="h-12 flex-1 rounded-2xl" />
        <Skeleton className="h-12 w-28 rounded-2xl" />
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <Card className={cn(
        'p-8 text-center bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-emerald-500/10',
        ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
        className
      )}>
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 animate-in zoom-in-50 duration-300">
          <CheckCircle className="h-8 w-8 text-emerald-500" />
        </div>
        <h3 className="text-xl font-bold font-heading mb-2 text-foreground">You&apos;re Subscribed! 🎉</h3>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">{successMessage}</p>
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground bg-muted/50 py-2 px-4 rounded-xl w-fit mx-auto border border-border/40">
          <Mail className="h-3.5 w-3.5 text-primary" />
          <span>Check your inbox for confirmation details</span>
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <form onSubmit={handleSubmit} className={cn('flex items-center gap-2.5', className)}>
        <div className="flex-1 relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="email"
            placeholder={placeholder}
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            className={cn(
              'pl-10 bg-background/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm transition-all duration-300 focus:ring-2 focus:ring-primary/40',
              ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
              error && 'border-destructive'
            )}
            disabled={disabled || isLoading}
            autoFocus={autoFocus}
          />
        </div>
        <Button
          type="submit"
          disabled={disabled || isLoading || !email}
          className={cn(
            'gap-1.5 font-medium shadow-md transition-all duration-300 hover:shadow-primary/25 hover:scale-[1.02] active:scale-[0.98]',
            ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default
          )}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Subscribe</span>
            </>
          )}
        </Button>
      </form>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Card className={cn(
        'p-5 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl',
        ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
        className
      )}>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-foreground">Stay Updated</h4>
              <p className="text-xs text-muted-foreground">Get weekly AI career highlights.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Input
                type="email"
                placeholder={placeholder}
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                onFocus={() => setIsFocused(true)}
                onBlur={handleBlur}
                className={cn(
                  'bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 transition-all duration-300',
                  ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
                  error && 'border-destructive'
                )}
                disabled={disabled || isLoading}
              />
            </div>
            <Button
              type="submit"
              disabled={disabled || isLoading || !email}
              className={cn(
                'gap-1.5 font-medium shadow-md transition-all duration-300 hover:shadow-primary/25',
                ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default
              )}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                buttonText
              )}
            </Button>
          </div>
          {error && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" />
              {error}
            </p>
          )}
          {showPrivacyNotice && (
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-0.5">
              <Shield className="h-3 w-3 text-primary" />
              {privacyNotice}
            </p>
          )}
        </form>
      </Card>
    );
  }

  // Hero variant
  if (variant === 'hero') {
    return (
      <div className={cn('space-y-5 text-center relative', className)}>
        {/* Glow backdrop */}
        <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/20 via-purple-500/10 to-blue-500/20 blur-2xl opacity-75 pointer-events-none -z-10" />

        <div className="flex items-center justify-center">
          <Badge variant="outline" className="gap-1.5 py-1 px-3 bg-background/50 backdrop-blur-md border-primary/30 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Stay Ahead of the Curve</span>
          </Badge>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl md:text-4xl font-bold font-heading tracking-tight text-foreground">
            Never Miss an AI Opportunity
          </h2>
          <p className="text-muted-foreground text-sm md:text-base max-w-lg mx-auto">
            Get curated AI jobs, high-paying freelance gigs, and cutting-edge industry insights delivered straight to your inbox weekly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto relative z-10">
          <div className="flex-1 relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="email"
              placeholder={placeholder}
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={handleBlur}
              className={cn(
                'pl-11 h-12 text-base bg-background/80 dark:bg-slate-900/80 backdrop-blur-xl border-2 border-white/30 dark:border-white/15 shadow-xl transition-all duration-300 focus:ring-2 focus:ring-primary/40',
                ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
                error && 'border-destructive'
              )}
              disabled={disabled || isLoading}
              autoFocus={autoFocus}
            />
          </div>
          <Button
            type="submit"
            disabled={disabled || isLoading || !email}
            size="lg"
            className={cn(
              'gap-2 h-12 px-7 font-medium bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300',
              ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Subscribing...</span>
              </>
            ) : (
              <>
                <span>{buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {error && (
          <p className="text-sm text-destructive flex items-center justify-center gap-1.5 animate-in fade-in duration-200">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground pt-1">
          {showBenefits && benefits.map((benefit, index) => (
            <span key={index} className="flex items-center gap-1.5 font-medium text-foreground/80">
              <Check className="h-3.5 w-3.5 text-primary" />
              {benefit}
            </span>
          ))}
          {showSocialProof && (
            <span className="flex items-center gap-1.5 font-medium text-foreground/80">
              <Users className="h-3.5 w-3.5 text-primary" />
              {socialProof.count.toLocaleString()}+ {socialProof.label}
            </span>
          )}
        </div>

        {showPrivacyNotice && (
          <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5 pt-1">
            <Shield className="h-3 w-3 text-primary" />
            <span>{privacyNotice}</span>
          </p>
        )}
      </div>
    );
  }

  // Default variant
  return (
    <Card className={cn(
      'p-6 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl shadow-black/5',
      ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
      className
    )}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex-shrink-0">
            <Mail className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-base text-foreground">Subscribe to AI Career Updates</h4>
            <p className="text-sm text-muted-foreground">
              Get the latest high-paying AI jobs and industry trends delivered directly to your inbox.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="email"
              placeholder={placeholder}
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={handleBlur}
              className={cn(
                'pl-10 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 transition-all duration-300',
                ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default,
                SIZE_STYLES[size as keyof typeof SIZE_STYLES] || SIZE_STYLES.default,
                error && 'border-destructive'
              )}
              disabled={disabled || isLoading}
              autoFocus={autoFocus}
            />
          </div>
          <Button
            type="submit"
            disabled={disabled || isLoading || !email}
            className={cn(
              'gap-2 font-medium shadow-md transition-all duration-300 hover:shadow-primary/25 hover:scale-[1.02] active:scale-[0.98]',
              SIZE_STYLES[size as keyof typeof SIZE_STYLES] || SIZE_STYLES.default,
              ROUNDED_STYLES[rounded as keyof typeof ROUNDED_STYLES] || ROUNDED_STYLES.default
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Subscribing...</span>
              </>
            ) : (
              <>
                <span>{buttonText}</span>
                <Send className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        {error && (
          <p className="text-sm text-destructive flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 border-t border-border/50">
          {showBenefits && benefits.slice(0, 2).map((benefit, index) => (
            <span key={index} className="flex items-center gap-1 font-medium text-foreground/80">
              <Check className="h-3.5 w-3.5 text-primary" />
              {benefit}
            </span>
          ))}
          {showSocialProof && (
            <span className="flex items-center gap-1 font-medium text-foreground/80">
              <Users className="h-3.5 w-3.5 text-primary" />
              {socialProof.count.toLocaleString()}+ {socialProof.label}
            </span>
          )}
          {showPrivacyNotice && (
            <span className="flex items-center gap-1 text-[11px] ml-auto">
              <Shield className="h-3 w-3 text-primary" />
              <span>{privacyNotice}</span>
            </span>
          )}
        </div>
      </form>
    </Card>
  );
};

export default EmailSubscription;