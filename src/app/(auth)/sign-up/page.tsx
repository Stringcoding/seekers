'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  AtSign,
  Shield,
  Check,
  Users,
  Briefcase,
  Rocket,
  Loader2,
  MailCheck,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { useCountry } from '@/providers/country-provider';

// ============================================================
// GOOGLE ICON
// ============================================================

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

// ============================================================
// PASSWORD STRENGTH
// ============================================================

const checkPasswordStrength = (password: string) => {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  return score;
};

const getPasswordStrengthLabel = (score: number) => {
  if (score <= 1) {
    return {
      label: 'Weak',
      color: 'text-destructive',
      bar: 'bg-destructive',
    };
  }

  if (score <= 2) {
    return {
      label: 'Fair',
      color: 'text-amber-500',
      bar: 'bg-amber-500',
    };
  }

  if (score <= 3) {
    return {
      label: 'Good',
      color: 'text-blue-500',
      bar: 'bg-blue-500',
    };
  }

  if (score <= 4) {
    return {
      label: 'Strong',
      color: 'text-emerald-500',
      bar: 'bg-emerald-500',
    };
  }

  return {
    label: 'Very Strong',
    color: 'text-emerald-600',
    bar: 'bg-emerald-600',
  };
};

// ============================================================
// FORM TYPE
// ============================================================

type FormData = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormData | 'terms', string>>;

// ============================================================
// SIGN UP PAGE
// ============================================================

export default function SignUpPage() {
  const router = useRouter();

  const { signUp } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();

  // IMPORTANT:
  // CountryProvider exposes selectedCountry, not country.
  const {
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isLoading: isCountryLoading,
  } = useCountry();

  // ============================================================
  // FORM STATE
  // ============================================================

  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormData, boolean>>
  >({});

  const [isSignUpSuccess, setIsSignUpSuccess] = useState(false);

  // ============================================================
  // PASSWORD STATE
  // ============================================================

  const passwordStrength = checkPasswordStrength(formData.password);

  const passwordStrengthInfo =
    getPasswordStrengthLabel(passwordStrength);

  const passwordMatch =
    !formData.confirmPassword ||
    formData.password === formData.confirmPassword;

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };

        delete next[name as keyof FormErrors];

        return next;
      });
    }
  };

  // ============================================================
  // VALIDATE FIELD
  // ============================================================

  const validateField = (
    field: keyof FormData
  ): boolean => {
    let errorMsg = '';

    const val = formData[field].trim();

    switch (field) {
      case 'fullName':
        if (!val) {
          errorMsg = 'Full name is required';
        } else if (val.length < 2) {
          errorMsg = 'Name must be at least 2 characters';
        }
        break;

      case 'username':
        if (!val) {
          errorMsg = 'Username is required';
        } else if (val.length < 3) {
          errorMsg = 'Username must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(val)) {
          errorMsg =
            'Letters, numbers, and underscores only';
        }
        break;

      case 'email':
        if (!val) {
          errorMsg = 'Email is required';
        } else if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
        ) {
          errorMsg =
            'Please enter a valid email address';
        }
        break;

      case 'password':
        if (!formData.password) {
          errorMsg = 'Password is required';
        } else if (formData.password.length < 8) {
          errorMsg =
            'Password must be at least 8 characters';
        }
        break;

      case 'confirmPassword':
        if (!formData.confirmPassword) {
          errorMsg = 'Please confirm your password';
        } else if (!passwordMatch) {
          errorMsg = 'Passwords do not match';
        }
        break;
    }

    setErrors((prev) => {
      const next = { ...prev };

      if (errorMsg) {
        next[field] = errorMsg;
      } else {
        delete next[field];
      }

      return next;
    });

    return !errorMsg;
  };

  // ============================================================
  // HANDLE BLUR
  // ============================================================

  const handleBlur = (field: keyof FormData) => {
    setTouched((prev) => ({
      ...prev,
      [field]: true,
    }));

    validateField(field);
  };

  // ============================================================
  // VALIDATE FORM
  // ============================================================

  const validateForm = (): boolean => {
    const fields: (keyof FormData)[] = [
      'fullName',
      'username',
      'email',
      'password',
      'confirmPassword',
    ];

    let isValid = true;

    // Mark all fields touched
    setTouched({
      fullName: true,
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    fields.forEach((field) => {
      const fieldValid = validateField(field);

      if (!fieldValid) {
        isValid = false;
      }
    });

    if (!acceptTerms) {
      setErrors((prev) => ({
        ...prev,
        terms:
          'You must accept the terms and conditions',
      }));

      isValid = false;
    } else {
      setErrors((prev) => {
        const next = { ...prev };

        delete next.terms;

        return next;
      });
    }

    return isValid;
  };

  // ============================================================
  // HANDLE SIGN UP
  // ============================================================

  // ============================================================
  // HANDLE SIGN UP — DEBUG VERSION
  // ============================================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    console.group('[AI Seeker Signup] Submission started');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Country loading:', isCountryLoading);
    console.log('Selected country:', selectedCountry);
    console.log('Email provided:', Boolean(formData.email.trim()));
    console.log('Username provided:', Boolean(formData.username.trim()));

    // Prevent submitting while country detection is running
    if (isCountryLoading) {
      console.warn('[AI Seeker Signup] Country detection is still running.');
      console.groupEnd();

      addInfo('Please wait while we determine your country.');
      return;
    }

    if (!validateForm()) {
      console.warn('[AI Seeker Signup] Form validation failed.');
      console.log('Validation errors:', errors);
      console.groupEnd();

      addError('Please fix the errors before continuing');
      return;
    }

    if (!selectedCountry) {
      console.error('[AI Seeker Signup] No country selected.');
      console.groupEnd();

      addError(
        'We could not determine your country. Please try again.'
      );
      return;
    }

    setIsLoading(true);

    try {
      console.log('[AI Seeker Signup] Calling signUp()...');

      const signUpResult = await signUp(
        formData.email.trim(),
        formData.password,
        {
          full_name: formData.fullName.trim(),
          username: formData.username.trim(),
          country: selectedCountry,
        }
      );

      // Log the complete returned result, without logging the password.
      console.log('[AI Seeker Signup] Raw signUp result:', signUpResult);

      const { error } = signUpResult;

      if (error) {
        console.error('[AI Seeker Signup] Supabase returned an error.');
        console.error('Raw error object:', error);

        console.error('Error properties:', {
          name: error.name,
          message: error.message,
          status: error.status,
          code: error.code,
          details: error.details,
          hint: error.hint,
          cause: error.cause,
        });

        console.error(
          'Enumerable error keys:',
          Object.keys(error)
        );

        try {
          console.error(
            'Serialized error:',
            JSON.stringify(error, Object.getOwnPropertyNames(error), 2)
          );
        } catch (serializationError) {
          console.error(
            'Could not serialize the returned error:',
            serializationError
          );
        }

        const message =
          typeof error.message === 'string' && error.message.trim()
            ? error.message
            : 'Failed to create account. Check the browser console for details.';

        if (
          message.toLowerCase().includes('user already registered')
        ) {
          addError(
            'An account with this email already exists. Please sign in.'
          );
        } else if (
          message.toLowerCase().includes('username')
        ) {
          addError(
            'This username may already be taken. Please choose another one.'
          );
        } else {
          addError(message);
        }

        setIsLoading(false);
        console.groupEnd();
        return;
      }

      console.log(
        '[AI Seeker Signup] signUp() completed without a returned error.'
      );
      console.log(
        '[AI Seeker Signup] Returned data:',
        signUpResult?.data
      );

      // Save verification email
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'ai-seeker-verification-email',
          formData.email.trim()
        );
      }

      // Success state
      setIsSignUpSuccess(true);

      addSuccess(
        'Account created successfully! Please verify your email.'
      );

      console.log('[AI Seeker Signup] Redirecting to /verify-email.');

      window.setTimeout(() => {
        router.push('/verify-email');
      }, 1500);
    } catch (err: unknown) {
      console.error(
        '[AI Seeker Signup] An exception was thrown during signup.'
      );
      console.error('Raw caught exception:', err);

      if (err instanceof Error) {
        console.error('Exception name:', err.name);
        console.error('Exception message:', err.message);
        console.error('Exception stack:', err.stack);
        console.error('Exception cause:', err.cause);
      } else {
        console.error('Exception type:', typeof err);

        try {
          console.error(
            'Serialized exception:',
            JSON.stringify(
              err,
              err && typeof err === 'object'
                ? Object.getOwnPropertyNames(err)
                : undefined,
              2
            )
          );
        } catch (serializationError) {
          console.error(
            'Could not serialize exception:',
            serializationError
          );
        }
      }

      const errorMessage =
        err instanceof Error && err.message
          ? err.message
          : 'An unexpected error occurred. Check the browser console for details.';

      addError(errorMessage);
      setIsLoading(false);
      console.groupEnd();
    }
  };


      // ========================================================
      // SIGN UP ERROR
      // ========================================================

      if (error) {
        const message =
          error.message ||
          'Failed to create account';

        if (
          message
            .toLowerCase()
            .includes('user already registered')
        ) {
          addError(
            'An account with this email already exists. Please sign in.'
          );
        } else if (
          message
            .toLowerCase()
            .includes('username')
        ) {
          addError(
            'This username may already be taken. Please choose another one.'
          );
        } else {
          addError(message);
        }

        setIsLoading(false);
        return;
      }

      // ========================================================
      // SAVE VERIFICATION EMAIL
      // ========================================================

      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'ai-seeker-verification-email',
          formData.email.trim()
        );
      }

      // ========================================================
      // SUCCESS
      // ========================================================

      setIsSignUpSuccess(true);

      addSuccess(
        'Account created successfully! Please verify your email.'
      );

      // Redirect after a short delay
      window.setTimeout(() => {
        router.push('/verify-email');
      }, 1500);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred';

      addError(errorMessage);

      setIsLoading(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex">
      {/* ======================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* ======================================================
          LEFT SIDE
      ====================================================== */}

      <div className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-md bg-background/60 backdrop-blur-xl border border-white/10 dark:border-white/5 p-8 rounded-3xl shadow-2xl shadow-primary/5">

          {/* ==================================================
              LOGO
          ================================================== */}

          <div className="flex items-center gap-3 mb-8">
            <Link
              href="/"
              className="flex items-center gap-2 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-all group-hover:scale-105">
                <Sparkles className="h-5 w-5 text-white" />
              </div>

              <div className="flex flex-col">
                <span className="text-xl font-bold font-heading text-foreground tracking-tight">
                  AI<span className="text-primary">
                    Seeker
                  </span>
                </span>

                <span className="text-[10px] text-muted-foreground uppercase tracking-wider leading-none">
                  Create Account
                </span>
              </div>
            </Link>
          </div>

          {/* ==================================================
              SUCCESS STATE
          ================================================== */}

          {isSignUpSuccess ? (
            <div className="space-y-6 animate-in fade-in-50 duration-500">

              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center backdrop-blur-md">

                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 shadow-inner">
                  <MailCheck className="h-8 w-8 text-emerald-500" />
                </div>

                <h3 className="text-xl font-bold mb-2">
                  Check Your Email
                </h3>

                <p className="text-muted-foreground text-sm">
                  We've sent a verification link to
                  <br />

                  <span className="font-medium text-foreground">
                    {formData.email}
                  </span>
                </p>

                <p className="text-xs text-muted-foreground mt-4">
                  Click the link in the email to verify
                  your account and start exploring
                  opportunities.
                </p>
              </div>

              <div className="flex flex-col gap-3">

                <Button
                  type="button"
                  onClick={() =>
                    router.push('/verify-email')
                  }
                  className="w-full gap-2 shadow-lg shadow-primary/20"
                >
                  <Mail className="h-4 w-4" />
                  Go to Verification Page
                </Button>

                <Link
                  href="/sign-in"
                  className="w-full"
                >
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-2 border-white/10 bg-background/40 hover:bg-background/60"
                  >
                    Back to Sign In
                  </Button>
                </Link>

              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 backdrop-blur-md">

                <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />

                <p className="text-xs text-amber-600 dark:text-amber-400">
                  Didn't receive the email? Check your
                  spam folder or request a new one on
                  the verification page.
                </p>

              </div>
            </div>
          ) : (
            <>
              {/* ==================================================
                  HEADER
              ================================================== */}

              <div className="mb-6">

                <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
                  Get Started Free
                </h1>

                <p className="text-muted-foreground text-sm mt-1.5">
                  Join thousands of AI professionals
                  finding elite remote roles
                </p>

              </div>

              {/* ==================================================
                  SOCIAL AUTH
              ================================================== */}

              <div className="grid grid-cols-2 gap-3 mb-6">

                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-white/10 bg-background/40 hover:bg-background/80 backdrop-blur-md transition-all"
                  onClick={() =>
                    addInfo(
                      'Google sign-up coming soon!'
                    )
                  }
                >
                  <GoogleIcon />
                  <span>Google</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-white/10 bg-background/40 hover:bg-background/80 backdrop-blur-md transition-all"
                  onClick={() =>
                    addInfo(
                      'GitHub sign-up coming soon!'
                    )
                  }
                >
                  <FaGithub className="h-4 w-4" />
                  <span>GitHub</span>
                </Button>

              </div>

              {/* ==================================================
                  DIVIDER
              ================================================== */}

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

              {/* ==================================================
                  FORM
              ================================================== */}

              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* ==================================================
                    FULL NAME
                ================================================== */}

                <div>

                  <label
                    htmlFor="fullName"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Full Name{' '}
                    <span className="text-destructive">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="fullName"
                      name="fullName"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={() =>
                        handleBlur('fullName')
                      }
                      autoComplete="name"
                      className={cn(
                        'pl-9 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                        touched.fullName &&
                          errors.fullName &&
                          'border-destructive focus-visible:ring-destructive'
                      )}
                    />

                  </div>

                  {touched.fullName &&
                    errors.fullName && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.fullName}
                      </p>
                    )}

                </div>

                {/* ==================================================
                    USERNAME
                ================================================== */}

                <div>

                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Username{' '}
                    <span className="text-destructive">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="username"
                      name="username"
                      placeholder="johndoe"
                      value={formData.username}
                      onChange={handleChange}
                      onBlur={() =>
                        handleBlur('username')
                      }
                      autoComplete="username"
                      className={cn(
                        'pl-9 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                        touched.username &&
                          errors.username &&
                          'border-destructive focus-visible:ring-destructive'
                      )}
                    />

                  </div>

                  {touched.username &&
                    errors.username && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.username}
                      </p>
                    )}

                  {!errors.username &&
                    formData.username.length >= 3 && (
                      <p className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Username looks valid
                      </p>
                    )}

                </div>

                {/* ==================================================
                    EMAIL
                ================================================== */}

                <div>

                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Email Address{' '}
                    <span className="text-destructive">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={() =>
                        handleBlur('email')
                      }
                      autoComplete="email"
                      className={cn(
                        'pl-9 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                        touched.email &&
                          errors.email &&
                          'border-destructive focus-visible:ring-destructive'
                      )}
                    />

                  </div>

                  {touched.email &&
                    errors.email && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.email}
                      </p>
                    )}

                </div>

                {/* ==================================================
                    PASSWORD
                ================================================== */}

                <div>

                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Password{' '}
                    <span className="text-destructive">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="password"
                      name="password"
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      placeholder="Create a strong password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={() =>
                        handleBlur('password')
                      }
                      autoComplete="new-password"
                      className={cn(
                        'pl-9 pr-10 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                        touched.password &&
                          errors.password &&
                          'border-destructive focus-visible:ring-destructive'
                      )}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (prev) => !prev
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                  </div>

                  {/* PASSWORD STRENGTH */}

                  {formData.password && (
                    <div className="mt-2 space-y-1.5">

                      <div className="flex items-center gap-2">

                        <div className="flex-1 h-1.5 rounded-full bg-muted/80 overflow-hidden">

                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500',
                              passwordStrengthInfo.bar
                            )}
                            style={{
                              width: `${
                                (passwordStrength / 5) *
                                100
                              }%`,
                            }}
                          />

                        </div>

                        <span
                          className={cn(
                            'text-xs font-medium',
                            passwordStrengthInfo.color
                          )}
                        >
                          {
                            passwordStrengthInfo.label
                          }
                        </span>

                      </div>

                      <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">

                        <span
                          className={
                            passwordStrength >= 1
                              ? 'text-emerald-500 font-medium'
                              : ''
                          }
                        >
                          {passwordStrength >= 1
                            ? '✓'
                            : '○'}{' '}
                          8+ chars
                        </span>

                        <span
                          className={
                            passwordStrength >= 3
                              ? 'text-emerald-500 font-medium'
                              : ''
                          }
                        >
                          {passwordStrength >= 3
                            ? '✓'
                            : '○'}{' '}
                          Mixed case & number
                        </span>

                        <span
                          className={
                            passwordStrength >= 4
                              ? 'text-emerald-500 font-medium'
                              : ''
                          }
                        >
                          {passwordStrength >= 4
                            ? '✓'
                            : '○'}{' '}
                          Special char
                        </span>

                      </div>
                    </div>
                  )}

                  {touched.password &&
                    errors.password && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.password}
                      </p>
                    )}

                </div>

                {/* ==================================================
                    CONFIRM PASSWORD
                ================================================== */}

                <div>

                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Confirm Password{' '}
                    <span className="text-destructive">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={
                        showConfirmPassword
                          ? 'text'
                          : 'password'
                      }
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={() =>
                        handleBlur(
                          'confirmPassword'
                        )
                      }
                      autoComplete="new-password"
                      className={cn(
                        'pl-9 pr-10 bg-background/40 border-white/10 backdrop-blur-md focus:border-primary',
                        formData.confirmPassword &&
                          !passwordMatch &&
                          'border-destructive focus-visible:ring-destructive'
                      )}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          (prev) => !prev
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                  </div>

                  {formData.confirmPassword &&
                    !passwordMatch && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Passwords do not match
                      </p>
                    )}

                  {formData.confirmPassword &&
                    passwordMatch && (
                      <p className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Passwords match
                      </p>
                    )}

                </div>

                {/* ==================================================
                    COUNTRY
                ================================================== */}

                <div className="p-3 rounded-xl bg-muted/20 border border-white/5">

                  <div className="flex items-center gap-3">

                    <div className="text-2xl">
                      {isCountryLoading
                        ? '🌍'
                        : selectedCountryFlag}
                    </div>

                    <div className="flex-1">

                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Registration Country
                      </p>

                      <p className="text-sm font-medium">
                        {isCountryLoading
                          ? 'Detecting your country...'
                          : selectedCountryName}
                      </p>

                    </div>

                    {isCountryLoading && (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    )}

                  </div>

                </div>

                {/* ==================================================
                    TERMS
                ================================================== */}

                <div className="flex items-start gap-3 pt-1">

                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={acceptTerms}
                    onClick={() =>
                      setAcceptTerms(
                        (prev) => !prev
                      )
                    }
                    className={cn(
                      'mt-0.5 w-5 h-5 flex-shrink-0 rounded border-2 transition-all flex items-center justify-center',
                      acceptTerms
                        ? 'bg-primary border-primary text-primary-foreground shadow-sm shadow-primary/30'
                        : 'border-muted-foreground/30 hover:border-primary/50 bg-background/50'
                    )}
                  >
                    {acceptTerms && (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <div>

                    <p className="text-xs text-muted-foreground leading-relaxed">

                      I agree to the{' '}

                      <Link
                        href="/terms"
                        className="text-primary hover:underline font-medium"
                      >
                        Terms of Service
                      </Link>

                      {' '}and{' '}

                      <Link
                        href="/privacy"
                        className="text-primary hover:underline font-medium"
                      >
                        Privacy Policy
                      </Link>

                    </p>

                    {errors.terms && (
                      <p className="text-xs text-destructive mt-1 font-medium">
                        {errors.terms}
                      </p>
                    )}

                  </div>

                </div>

                {/* ==================================================
                    SUBMIT
                ================================================== */}

                <Button
                  type="submit"
                  className="w-full gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all mt-2"
                  size="lg"
                  disabled={
                    isLoading ||
                    isCountryLoading
                  }
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : isCountryLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Detecting Country...
                    </>
                  ) : (
                    <>
                      <Rocket className="h-4 w-4" />
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                {/* ==================================================
                    SIGN IN
                ================================================== */}

                <p className="text-center text-xs text-muted-foreground pt-2">

                  Already have an account?{' '}

                  <Link
                    href="/sign-in"
                    className="text-primary hover:underline font-semibold"
                  >
                    Sign In
                  </Link>

                </p>

              </form>
            </>
          )}

          {/* ======================================================
              TRUST INDICATORS
          ====================================================== */}

          <div className="mt-8 p-3.5 rounded-2xl bg-muted/20 border border-white/5 backdrop-blur-sm">

            <div className="flex items-center justify-around text-[11px] text-muted-foreground font-medium">

              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-primary" />
                Secure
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

      {/* ========================================================
          RIGHT SIDE
      ======================================================== */}

      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary via-primary-700 to-indigo-950 text-white relative overflow-hidden items-center justify-center p-16">

        {/* Background effects */}

        <div className="absolute inset-0 overflow-hidden pointer-events-none">

          <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-[100px]" />

          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-primary-foreground/10 rounded-full blur-[100px]" />

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[140px]" />

        </div>

        {/* Content */}

        <div className="relative z-10 max-w-xl mx-auto flex flex-col justify-center">

          <Badge className="bg-white/15 backdrop-blur-md text-white border-white/20 w-fit mb-6 px-3 py-1 shadow-inner">

            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-primary-foreground animate-pulse" />

            Join 10,000+ AI Professionals

          </Badge>

          <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4 tracking-tight leading-tight">
            Start Your AI Journey Today
          </h2>

          <p className="text-white/80 text-base md:text-lg mb-8 leading-relaxed font-light">
            Create your free account and discover
            high-paying AI training opportunities,
            RLHF roles, and freelance contracts from
            top companies worldwide.
          </p>

          {/* Features */}

          <div className="space-y-3.5 mb-8">

            {[
              'Access 1,622+ remote AI training & annotation jobs',
              'Get matched with top AI labs & enterprises',
              'Save jobs and track applications in real-time',
              'Join an elite community of AI developers & domain experts',
            ].map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-3"
              >

                <div className="w-6 h-6 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>

                <span className="text-white/90 text-sm font-medium">
                  {feature}
                </span>

              </div>
            ))}

          </div>

          {/* Testimonial */}

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">

            <p className="text-sm text-white/90 italic font-light">
              "AI Seeker helped me secure my dream AI
              training role in just 2 weeks. The curated
              listings and modern platform are unmatched!"
            </p>

            <div className="flex items-center gap-3 mt-4">

              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-white/20 to-white/40 backdrop-blur-md flex items-center justify-center text-sm font-bold border border-white/30 shadow">
                JD
              </div>

              <div>

                <div className="text-sm font-semibold tracking-wide">
                  John Doe
                </div>

                <div className="text-xs text-white/70">
                  AI Trainer & Developer
                </div>

              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
