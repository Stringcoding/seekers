'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Shield,
  Loader2,
  Users,
  Briefcase,
  Check,
  Rocket,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// Inline Google Icon
function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

// Inline LinkedIn Icon
function LinkedInIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#0A66C2"
        d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"
      />
    </svg>
  );
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signInWithProvider, user, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();

  const redirectTo =
    searchParams.get('redirect') ||
    searchParams.get('redirect_to') ||
    '/dashboard';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isVerificationSuccess, setIsVerificationSuccess] = useState(false);

  useEffect(() => {
    const verified = searchParams.get('verified');
    if (verified === 'true') {
      setIsVerificationSuccess(true);
      addSuccess('Email verified successfully! Please sign in.');
    }
  }, [searchParams, addSuccess]);

  useEffect(() => {
    if (user) {
      if (
        isAdmin &&
        (redirectTo === '/control-center' ||
          redirectTo.startsWith('/control-center'))
      ) {
        router.push('/control-center');
      } else {
        router.push(redirectTo);
      }
    }
  }, [user, router, redirectTo, isAdmin]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateField = (fieldName: 'email' | 'password', value: string) => {
    if (fieldName === 'email') {
      if (!value.trim()) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return 'Please enter a valid email address';
    }
    if (fieldName === 'password') {
      if (!value) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
    }
    return '';
  };

  const handleBlur = (fieldName: 'email' | 'password') => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const errorMsg = validateField(fieldName, formData[fieldName]);
    setErrors((prev) => ({ ...prev, [fieldName]: errorMsg }));
  };

  const validateAll = () => {
    const emailError = validateField('email', formData.email);
    const passwordError = validateField('password', formData.password);

    const newErrors = {
      ...(emailError && { email: emailError }),
      ...(passwordError && { password: passwordError }),
    };

    setErrors(newErrors);
    setTouched({ email: true, password: true });

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateAll()) {
      addError('Please fix the errors before continuing');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signIn(formData.email, formData.password);

      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          addError('Invalid email or password. Please try again.');
        } else if (error.message?.includes('Email not confirmed')) {
          addError(
            'Please verify your email before signing in. Check your inbox.',
          );
        } else {
          addError(error.message || 'Failed to sign in');
        }
        setIsLoading(false);
        return;
      }

      addSuccess('Welcome back! Redirecting...');

      setTimeout(() => {
        if (isAdmin || redirectTo.startsWith('/control-center')) {
          router.push('/control-center');
        } else {
          router.push(redirectTo);
        }
      }, 500);
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      addError(errorMessage);
      setIsLoading(false);
    }
  };

  // ============================================================
  // OAUTH SIGN-IN HANDLER (Google)
  // ============================================================

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) {
      return;
    }

    setIsGoogleLoading(true);

    try {
      const { error } = await signInWithProvider('google');

      if (error) {
        const message =
          typeof error.message === 'string' && error.message.trim()
            ? error.message
            : 'Could not start Google sign-in. Please try again.';

        addError(message);
        setIsGoogleLoading(false);
      }
    } catch (err) {
      console.error('[AI Seeker Signin] Google sign-in failed:', err);

      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Could not start Google sign-in. Please try again.';

      addError(message);
      setIsGoogleLoading(false);
    }
  };

  const handleLinkedInSignIn = () => {
    addInfo('LinkedIn sign-in coming soon!');
  };

  const isAdminRoute =
    redirectTo === '/control-center' ||
    redirectTo.startsWith('/control-center');

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex">
      {/* Ambient Glassmorphic Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Left Side - Form Container */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-md bg-background/60 backdrop-blur-xl border border-white/10 dark:border-white/5 p-8 rounded-3xl shadow-2xl shadow-primary/5">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <Link
              href="/"
              aria-label="AI Seeker — Home"
              className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
            >
              <Image
                src="/logoseeker.png"
                alt="AI Seeker"
                width={120}
                height={40}
                priority
                sizes="(max-width: 640px) 100px, 120px"
                className="h-9 w-auto max-w-[100px] sm:max-w-[120px] object-contain transition-transform duration-200 group-hover:scale-105 will-change-transform"
              />
            </Link>
          </div>

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
              Welcome Back
            </h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Sign in to continue your AI training journey
            </p>
          </div>

          {/* Admin Redirect Notice */}
          {isAdminRoute && (
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-2 mb-4">
              <Shield className="h-4 w-4 text-primary shrink-0" />
              <p className="text-xs text-foreground">
                <span className="font-semibold">Admin Access Required.</span>{' '}
                Please sign in with your administrative credentials.
              </p>
            </div>
          )}

          {/* Email Verification Banner */}
          {isVerificationSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm mb-6">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold text-emerald-950 dark:text-emerald-300">
                  Email Verified!
                </p>
                <p className="text-emerald-800/80 dark:text-emerald-400/80 mt-0.5 font-medium">
                  Your email has been verified successfully. Please sign in to
                  continue.
                </p>
              </div>
            </div>
          )}

          {/* 🟢 SOCIAL SIGN-IN (HIDDEN ON ADMIN ROUTE) */}
          {!isAdminRoute && (
            <>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-white/10 bg-background/40 hover:bg-background/80 backdrop-blur-md transition-all"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isLoading}
                  aria-busy={isGoogleLoading}
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>{isGoogleLoading ? 'Connecting…' : 'Google'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-white/10 bg-background/40 hover:bg-background/80 backdrop-blur-md transition-all"
                  onClick={handleLinkedInSignIn}
                >
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                </Button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background/80 px-2 text-muted-foreground font-medium tracking-wider">
                    Or continue with email
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
              >
                Email Address <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={() => handleBlur('email')}
                  aria-invalid={!!(touched.email && errors.email)}
                  aria-describedby={
                    touched.email && errors.email ? 'email-error' : undefined
                  }
                  className={cn(
                    'pl-9 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                    touched.email &&
                      errors.email &&
                      'border-destructive focus-visible:ring-destructive',
                  )}
                />
              </div>
              {touched.email && errors.email && (
                <p
                  id="email-error"
                  className="text-xs text-destructive font-semibold flex items-center gap-1.5 mt-1"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Password <span className="text-destructive">*</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-primary hover:underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={!!(touched.password && errors.password)}
                  aria-describedby={
                    touched.password && errors.password
                      ? 'password-error'
                      : undefined
                  }
                  className={cn(
                    'pl-9 pr-10 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                    touched.password &&
                      errors.password &&
                      'border-destructive focus-visible:ring-destructive',
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-1 focus:ring-primary rounded p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {touched.password && errors.password && (
                <p
                  id="password-error"
                  className="text-xs text-destructive font-semibold flex items-center gap-1.5 mt-1"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me Option */}
            <div className="flex items-center gap-3 pt-1">
              <div
                role="checkbox"
                aria-checked={formData.rememberMe}
                tabIndex={0}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    rememberMe: !prev.rememberMe,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFormData((prev) => ({
                      ...prev,
                      rememberMe: !prev.rememberMe,
                    }));
                  }
                }}
                className={cn(
                  'w-4 h-4 rounded-md border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  formData.rememberMe
                    ? 'bg-primary border-primary text-primary-foreground shadow-sm'
                    : 'border-muted-foreground/30 hover:border-primary/50',
                )}
              >
                {formData.rememberMe && (
                  <Check className="h-3 w-3 stroke-[3]" />
                )}
              </div>
              <label
                className="text-xs text-muted-foreground cursor-pointer select-none font-semibold"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    rememberMe: !prev.rememberMe,
                  }))
                }
              >
                Remember me on this device
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all mt-2"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            {/* 🟢 SIGN UP REDIRECT (HIDDEN ON ADMIN ROUTE) */}
            {!isAdminRoute && (
              <p className="text-center text-xs text-muted-foreground pt-2">
                Don&apos;t have an account?{' '}
                <Link
                  href="/sign-up"
                  className="text-primary hover:underline font-bold"
                >
                  Sign Up Free
                </Link>
              </p>
            )}
          </form>

          {/* Trust Indicators */}
          <div className="mt-8 p-3.5 rounded-2xl bg-muted/20 border border-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-around text-[11px] text-muted-foreground font-medium">
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-primary" />
                Encrypted
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-primary" />
                10K+ Members
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-primary" />
                1,622+ Jobs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Immersive Glassmorphic Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary via-primary-700 to-indigo-950 text-white relative overflow-hidden items-center justify-center p-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-primary-foreground/10 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[140px]" />
        </div>

        <div className="relative z-10 max-w-xl mx-auto flex flex-col justify-center">
          <Badge className="bg-white/15 backdrop-blur-md text-white border-white/20 w-fit mb-6 px-3 py-1 shadow-inner">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-primary-foreground animate-pulse" />
            Welcome Back
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4 tracking-tight leading-tight">
            Your AI Career Awaits
          </h2>
          <p className="text-white/80 text-base md:text-lg mb-8 leading-relaxed font-light">
            Sign in to access your saved jobs, applications, and personalized
            AI training opportunities.
          </p>

          <div className="space-y-3.5 mb-8">
            {[
              'Access saved jobs and active applications',
              'Get personalized job recommendations',
              'Track real-time application status',
              'Join our exclusive AI trainer community',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-white/90 text-sm font-medium">
                  {feature}
                </span>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
            <p className="text-sm text-white/90 italic font-light">
              &ldquo;AI Seeker transformed my career. I found a remote AI
              training role with a top company within a week!&rdquo;
            </p>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-white/20 to-white/40 backdrop-blur-md flex items-center justify-center text-sm font-bold border border-white/30 shadow">
                SC
              </div>
              <div>
                <div className="text-sm font-semibold tracking-wide">
                  Sarah Chen
                </div>
                <div className="text-xs text-white/70">
                  AI Trainer at Scale AI
                </div>
              </div>
            </div>
          </div>

          {/* 🟢 ADMIN ACCESS LINK (UPDATED TO SECRET ROUTE) */}
          <div className="mt-6 text-center">
            <Link
              href="/control-center"
              className="text-xs text-white/60 hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
            <p className="text-sm font-medium text-muted-foreground">
              Loading...
            </p>
          </div>
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
