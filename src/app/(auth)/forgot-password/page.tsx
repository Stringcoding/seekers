'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail,
  ArrowLeft,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Shield,
  Users,
  Briefcase,
  Award,
  Loader2,
  Send,
  ArrowRight,
  Lock,
  Key,
  ShieldCheck,
  MailCheck,
  Clock,
  Info
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Cooldown countdown timer effect
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  const validateEmail = (val: string = email) => {
    if (!val.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setError('Please enter a valid email address');
      return false;
    }
    setError('');
    return true;
  };

  const handleBlur = () => {
    setTouched(true);
    validateEmail();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    if (!validateEmail()) {
      // Fixed: Using Option 2
      addError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        if (error.message?.includes('User not found')) {
          // Fixed: Using Option 2
          addError('No account found with this email address.');
        } else {
          // Fixed: Using Option 2
          addError(error.message || 'Failed to send reset email');
        }
        return;
      }

      setIsSubmitted(true);
      // Fixed: Using Option 2
      addSuccess('Password reset email sent! Check your inbox.');
      setResendCooldown(60);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      // Fixed: Using Option 2
      addError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;

    setIsLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        // Fixed: Using Option 2
        addError(error.message || 'Failed to send reset email');
        return;
      }

      // Fixed: Using Option 2
      addSuccess('Reset email resent! Check your inbox.');
      setResendCooldown(60);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      // Fixed: Using Option 2
      addError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCooldown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="min-h-screen bg-background flex selection:bg-primary/20 selection:text-primary">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-primary-foreground relative overflow-hidden">
        {/* Ambient Glow Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-16 max-w-xl mx-auto w-full">
          <div>
            <Badge className="bg-white/15 text-white backdrop-blur-md border-white/20 hover:bg-white/20 w-fit mb-6 px-3 py-1">
              <Key className="h-3.5 w-3.5 mr-1.5" />
              Reset Password
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight mb-4">
              Don't Worry, We've Got You
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
              Enter your email address and we'll send you a link to reset your password and get back to your AI career.
            </p>

            <div className="space-y-3.5">
              {[
                'Secure password reset link sent to your email',
                'Link expires in 1 hour for security',
                'Create a new strong password',
                'Get back to finding AI opportunities',
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="h-3 w-3 text-white" />
                  </div>
                  <span className="text-primary-foreground/90 text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-white/80 flex-shrink-0" />
                <p className="text-xs text-primary-foreground/80 leading-relaxed">
                  Your account security is our priority. Reset links are uniquely generated and end-to-end encrypted.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs text-primary-foreground/80">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" /> 10K+ Members
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-4 w-4" /> 1,622+ Jobs
              </span>
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4" /> Secure
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md space-y-8">
          {/* Logo & Back */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/25 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-foreground">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold leading-none">
                  Reset Password
                </span>
              </div>
            </Link>

            <Link
              href="/sign-in"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </div>

          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Forgot Password?
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              No worries! Enter your email and we'll send you a reset link.
            </p>
          </div>

          {isSubmitted ? (
            /* Success State */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                  <MailCheck className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-lg font-bold text-foreground mb-1">Check Your Email</h2>
                <p className="text-xs text-muted-foreground">
                  We've sent a password reset link to <br />
                  <span className="font-semibold text-foreground text-sm">{email}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  The link will expire in 1 hour
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isLoading}
                  className="w-full gap-2 font-semibold"
                  variant="outline"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : resendCooldown > 0 ? (
                    <>
                      <Clock className="h-4 w-4" />
                      Resend in {formatCooldown(resendCooldown)}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Resend Email
                    </>
                  )}
                </Button>

                <Link href="/sign-in" className="block">
                  <Button className="w-full gap-2 font-semibold">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                  </Button>
                </Link>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  Didn't receive the email? Check your spam folder or try resending after the cooldown period.
                </p>
              </div>
            </div>
          ) : (
            /* Request Form */
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                  Email Address <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      setEmail(e.target.value);
                      if (touched) validateEmail(e.target.value);
                    }}
                    onBlur={handleBlur}
                    aria-invalid={!!(touched && error)}
                    aria-describedby={touched && error ? 'email-error' : undefined}
                    className={cn(
                      'pl-9 transition-colors',
                      touched && error && 'border-destructive focus-visible:ring-destructive'
                    )}
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
                {touched && error ? (
                  <p id="email-error" className="text-xs text-destructive font-medium flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {error}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Enter the email address associated with your AI Seeker account.
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full gap-2 font-semibold shadow-md shadow-primary/20"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Reset Link...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Reset Link
                    <ArrowRight className="h-4 w-4 ml-auto" />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground pt-2">
                Remember your password?{' '}
                <Link href="/sign-in" className="text-primary hover:underline font-semibold">
                  Sign In
                </Link>
              </p>
            </form>
          )}

          {/* Trust Indicators */}
          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-muted-foreground">
              <span className="flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-primary" /> Encrypted
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-primary" /> 10K+ Members
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Award className="h-3.5 w-3.5 text-primary" /> 4.8/5 Rating
              </span>
            </div>

            <p className="text-[11px] text-center text-muted-foreground/80 flex items-center justify-center gap-1">
              <Lock className="h-3 w-3" />
              Your information is secure and confidential
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}