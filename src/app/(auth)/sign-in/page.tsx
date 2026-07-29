'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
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
  ArrowLeft,
  Loader2,
  Users,
  Briefcase,
  Award,
  Check,
  Rocket
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// Inline Google Icon (lucide-react does not supply a standard Google logo)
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

// ✅ FIXED: Extract the main component logic to a separate function
function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, user } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isVerificationSuccess, setIsVerificationSuccess] = useState(false);

  // Check for email verification success in URL query
  useEffect(() => {
    const verified = searchParams.get('verified');
    if (verified === 'true') {
      setIsVerificationSuccess(true);
      addSuccess('Email verified successfully! Please sign in.');
    }
  }, [searchParams, addSuccess]);

  // Redirect if user is already authenticated
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData((prev: any) => ({
      ...prev,
      [name]: fieldValue
    }));

    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: '' }));
    }
  };

  const validateField = (fieldName: 'email' | 'password', value: string) => {
    if (fieldName === 'email') {
      if (!value.trim()) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
    }
    if (fieldName === 'password') {
      if (!value) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
    }
    return '';
  };

  const handleBlur = (fieldName: 'email' | 'password') => {
    setTouched((prev: any) => ({ ...prev, [fieldName]: true }));
    const errorMsg = validateField(fieldName, formData[fieldName]);
    setErrors((prev: any) => ({ ...prev, [fieldName]: errorMsg }));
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
      const { error }: any = await signIn(formData.email, formData.password);

      if (error) {
        if (error.message?.includes('Invalid login credentials')) {
          addError('Invalid email or password. Please try again.');
        } else if (error.message?.includes('Email not confirmed')) {
          addError('Please verify your email before signing in. Check your inbox.');
        } else {
          addError(error.message || 'Failed to sign in');
        }
        setIsLoading(false);
        return;
      }

      addSuccess('Welcome back! Redirecting to your dashboard...');

      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      addError(errorMessage);
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    addInfo('Google sign-in coming soon!');
  };

  const handleGithubSignIn = async () => {
    addInfo('GitHub sign-in coming soon!');
  };

  return (
    <div className="min-h-screen bg-background flex selection:bg-primary/20 selection:text-primary">
      {/* Left Side - Modern Glassmorphism Branding Feature Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary via-primary/90 to-indigo-950 text-primary-foreground relative overflow-hidden">
        {/* Dynamic Glowing Ambient Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-16 max-w-xl mx-auto w-full">
          <div>
            <Badge className="bg-white/10 text-white backdrop-blur-xl border border-white/20 hover:bg-white/20 w-fit mb-6 px-3.5 py-1.5 shadow-lg">
              <Sparkles className="h-3.5 w-3.5 mr-1.5 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
              Welcome Back
            </Badge>

            <h2 className="text-4xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-white via-primary-foreground to-primary-foreground/80 bg-clip-text text-transparent">
              Your AI Career Awaits
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed font-normal">
              Sign in to access your saved jobs, applications, and personalized AI training opportunities.
            </p>

            <div className="space-y-4">
              {[
                'Access saved jobs and active applications',
                'Get personalized job recommendations',
                'Track real-time application status',
                'Join our exclusive AI trainer community',
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3.5">
                  <div className="w-6 h-6 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Check className="h-3.5 w-3.5 text-white" />
                  </div>
                  <span className="text-primary-foreground/95 text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Glassmorphism Testimonial & Social Proof Card */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-2xl shadow-2xl shadow-black/20 relative overflow-hidden group hover:border-white/30 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <p className="text-sm text-primary-foreground/95 italic leading-relaxed relative z-10">
                &ldquo;AI Seeker transformed my career. I found a remote AI training role with a top company within a week!&rdquo;
              </p>
              <div className="flex items-center gap-3.5 mt-4 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-sm font-bold shadow-inner">
                  SC
                </div>
                <div>
                  <div className="text-sm font-bold">Sarah Chen</div>
                  <div className="text-xs text-primary-foreground/75 font-medium">AI Trainer at Scale AI</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/15 text-xs text-primary-foreground/85 font-medium">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-amber-300" /> 10K+ Members
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-cyan-300" /> 1,622+ Jobs
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-emerald-300" /> 4.8/5 Rating
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Authentication Form with Glass / Sleek Finish */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-gradient-to-b from-background via-background to-muted/20">
        <div className="w-full max-w-md space-y-8">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-foreground">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold leading-none">
                  Sign In Portal
                </span>
              </div>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-full border border-border/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 font-medium">
              Sign in to continue your AI training journey
            </p>
          </div>

          {/* Email Verification Banner */}
          {isVerificationSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold text-emerald-950 dark:text-emerald-300">
                  Email Verified!
                </p>
                <p className="text-emerald-800/80 dark:text-emerald-400/80 mt-0.5 font-medium">
                  Your email has been verified successfully. Please sign in to continue.
                </p>
              </div>
            </div>
          )}

          {/* Social Sign In Buttons */}
          <div className="grid grid-cols-2 gap-3.5">
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2.5 h-11 bg-background/60 backdrop-blur-md border-border/80 hover:bg-muted/80 hover:border-primary/50 transition-all shadow-sm rounded-xl font-semibold"
              onClick={handleGoogleSignIn}
            >
              <GoogleIcon />
              <span className="text-xs sm:text-sm">Google</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2.5 h-11 bg-background/60 backdrop-blur-md border-border/80 hover:bg-muted/80 hover:border-primary/50 transition-all shadow-sm rounded-xl font-semibold"
              onClick={handleGithubSignIn}
            >
              <FaGithub className="h-4 w-4" />
              <span className="text-xs sm:text-sm">GitHub</span>
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/80" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground font-bold tracking-wider">
                Or continue with email
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-bold text-foreground uppercase tracking-wider">
                Email Address <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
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
                  aria-describedby={touched.email && errors.email ? 'email-error' : undefined}
                  className={cn(
                    'pl-10 h-11 rounded-xl bg-background/50 backdrop-blur-sm transition-all border-border/80',
                    touched.email && errors.email && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
              </div>
              {touched.email && errors.email && (
                <p id="email-error" className="text-xs text-destructive font-semibold flex items-center gap-1.5 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-bold text-foreground uppercase tracking-wider">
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
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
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
                  aria-describedby={touched.password && errors.password ? 'password-error' : undefined}
                  className={cn(
                    'pl-10 pr-10 h-11 rounded-xl bg-background/50 backdrop-blur-sm transition-all border-border/80',
                    touched.password && errors.password && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-1 focus:ring-primary rounded p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {touched.password && errors.password && (
                <p id="password-error" className="text-xs text-destructive font-semibold flex items-center gap-1.5 mt-1">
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
                onClick={() => setFormData((prev: any) => ({ ...prev, rememberMe: !prev.rememberMe }))}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFormData((prev: any) => ({ ...prev, rememberMe: !prev.rememberMe }));
                  }
                }}
                className={cn(
                  'w-4 h-4 rounded-md border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  formData.rememberMe
                    ? 'bg-primary border-primary text-primary-foreground shadow-sm'
                    : 'border-input hover:border-primary/50'
                )}
              >
                {formData.rememberMe && <Check className="h-3 w-3 stroke-[3]" />}
              </div>
              <label
                className="text-xs text-muted-foreground cursor-pointer select-none font-semibold"
                onClick={() => setFormData((prev: any) => ({ ...prev, rememberMe: !prev.rememberMe }))}
              >
                Remember me on this device
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full gap-2 font-bold shadow-lg shadow-primary/25 h-12 rounded-xl text-base transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <Rocket className="h-5 w-5" />
                  Sign In
                  <ArrowRight className="h-5 w-5 ml-auto" />
                </>
              )}
            </Button>

            {/* Sign Up Redirect */}
            <p className="text-center text-xs text-muted-foreground pt-3 font-medium">
              Don&apos;t have an account?{' '}
              <Link href="/sign-up" className="text-primary hover:underline font-bold">
                Sign Up Free
              </Link>
            </p>
          </form>

          {/* Trust Footer */}
          <div className="pt-4 border-t border-border/80">
            <div className="flex items-center justify-center gap-4 text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-primary" /> End-to-End Encrypted
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Verified Employers
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ✅ FIXED: Export the page with Suspense boundary
export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-sm font-medium text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  );
}