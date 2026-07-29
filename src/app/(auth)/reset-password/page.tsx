'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    Lock,
    Eye,
    EyeOff,
    CheckCircle,
    AlertCircle,
    Sparkles,
    ArrowRight,
    Shield,
    ArrowLeft,
    Loader2,
    Key,
    ShieldCheck,
    Check,
    Award,
    Users,
    Briefcase,
    Rocket
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Password strength evaluator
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
    if (score <= 1) return { label: 'Weak', color: 'text-destructive', bar: 'bg-destructive' };
    if (score <= 2) return { label: 'Fair', color: 'text-amber-500', bar: 'bg-amber-500' };
    if (score <= 3) return { label: 'Good', color: 'text-blue-500', bar: 'bg-blue-500' };
    if (score <= 4) return { label: 'Strong', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    return { label: 'Very Strong', color: 'text-emerald-600', bar: 'bg-emerald-600' };
};

// ✅ FIXED: Extract the main component logic to a separate function
function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { addError, addSuccess } = useToast();
    const supabase = createClient();

    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [isValidToken, setIsValidToken] = useState(true);
    const [isCheckingToken, setIsCheckingToken] = useState(true);

    // Auto-redirect to sign in on successful submission
    useEffect(() => {
        if (!isSubmitted) return;

        const timer = setTimeout(() => {
            router.push('/sign-in?reset=true');
        }, 3000);

        return () => clearTimeout(timer);
    }, [isSubmitted, router]);

    // Check reset token / session state
    useEffect(() => {
        let isMounted = true;

        const checkToken = async () => {
            try {
                const accessToken = searchParams.get('access_token');
                const refreshToken = searchParams.get('refresh_token');
                const type = searchParams.get('type');

                // Set session explicitly if URL tokens are present
                if (accessToken && refreshToken && type === 'recovery') {
                    const { error } = await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    });

                    if (error) {
                        if (isMounted) {
                            setIsValidToken(false);
                            setIsCheckingToken(false);
                        }
                        return;
                    }

                    if (isMounted) {
                        setIsValidToken(true);
                        setIsCheckingToken(false);
                        addSuccess('Please enter your new password.');
                    }
                    return;
                }

                // Check for existing authenticated session
                const { data: { session } } = await supabase.auth.getSession();

                if (session && isMounted) {
                    setIsValidToken(true);
                    setIsCheckingToken(false);
                    return;
                }

                if (isMounted) {
                    setIsValidToken(false);
                    setIsCheckingToken(false);
                }
            } catch (err) {
                console.error('Error validating recovery token:', err);
                if (isMounted) {
                    setIsValidToken(false);
                    setIsCheckingToken(false);
                }
            }
        };

        // Supabase auth state listener for recovery events
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY' || (session && event === 'SIGNED_IN')) {
                if (isMounted) {
                    setIsValidToken(true);
                    setIsCheckingToken(false);
                }
            }
        });

        checkToken();

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, [searchParams, supabase.auth, addSuccess]);

    // Track password strength
    useEffect(() => {
        setPasswordStrength(checkPasswordStrength(formData.password));
    }, [formData.password]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleBlur = (field: string) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        validateField(field);
    };

    const validateField = (field: string) => {
        const newErrors: Record<string, string> = {};

        if (field === 'password') {
            if (!formData.password) {
                newErrors.password = 'Password is required';
            } else if (formData.password.length < 8) {
                newErrors.password = 'Password must be at least 8 characters';
            }
        }

        if (field === 'confirmPassword') {
            if (!formData.confirmPassword) {
                newErrors.confirmPassword = 'Please confirm your password';
            } else if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
        }

        setErrors((prev) => ({ ...prev, ...newErrors }));
        return !newErrors[field];
    };

    const validateForm = () => {
        const isPasswordValid = validateField('password');
        const isConfirmValid = validateField('confirmPassword');
        return isPasswordValid && isConfirmValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTouched({ password: true, confirmPassword: true });

        if (!validateForm()) {
            addError('Please fix the errors before continuing');
            return;
        }

        setIsLoading(true);

        try {
            const { error } = await supabase.auth.updateUser({
                password: formData.password,
            });

            if (error) {
                if (error.message?.toLowerCase().includes('session')) {
                    addError('Your session has expired. Please request a new password reset link.');
                    setIsValidToken(false);
                } else {
                    addError(error.message || 'Failed to update password');
                }
                return;
            }

            setIsSubmitted(true);
            addSuccess('Password updated successfully!');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
            addError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const passwordStrengthInfo = getPasswordStrengthLabel(passwordStrength);
    const isMatch = formData.confirmPassword && formData.password === formData.confirmPassword;

    // Loading state
    if (isCheckingToken) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center space-y-3">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
                    <p className="text-sm font-medium text-muted-foreground">Validating reset link...</p>
                </div>
            </div>
        );
    }

    // Invalid token state
    if (!isValidToken) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="w-full max-w-md text-center space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                        <AlertCircle className="h-10 w-10 text-destructive" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight mb-2">Invalid or Expired Link</h1>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            This password reset link is invalid or has expired. Please request a new one to continue.
                        </p>
                    </div>
                    <Link href="/forgot-password" className="inline-block w-full">
                        <Button className="w-full gap-2 font-semibold">
                            <Key className="h-4 w-4" />
                            Request New Reset Link
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    // Success state
    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="w-full max-w-md text-center space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <CheckCircle className="h-10 w-10 text-emerald-500" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight mb-2">Password Reset Successful!</h1>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Your password has been updated. Redirecting you to the sign-in page...
                        </p>
                    </div>
                    <Link href="/sign-in" className="inline-block w-full">
                        <Button className="w-full gap-2 font-semibold">
                            <ArrowLeft className="h-4 w-4" />
                            Go to Sign In Now
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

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
                            <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                            Secure Password Reset
                        </Badge>
                        <h2 className="text-4xl font-bold tracking-tight mb-4">
                            Create Your New Password
                        </h2>
                        <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
                            Choose a strong, unique password to keep your AI Seeker account protected.
                        </p>

                        <div className="space-y-3.5">
                            {[
                                'At least 8 characters long',
                                'Combination of letters, numbers, and symbols',
                                'Avoid personal or easily guessed information',
                                'Distinct from your previous passwords',
                            ].map((feature, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                                        <Check className="h-3 w-3 text-white" />
                                    </div>
                                    <span className="text-primary-foreground/90 text-sm font-medium">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <Shield className="h-5 w-5 text-white/80 flex-shrink-0" />
                                <p className="text-xs text-primary-foreground/80 leading-relaxed">
                                    Your new password is hash-encrypted using bcrypt and stored safely in our secure database.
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
                            Set New Password
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1.5">
                            Please enter and confirm your new account password.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                        {/* New Password */}
                        <div className="space-y-1.5">
                            <label htmlFor="password" className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                                New Password <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    placeholder="Create a strong password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    onBlur={() => handleBlur('password')}
                                    aria-invalid={!!(touched.password && errors.password)}
                                    aria-describedby={touched.password && errors.password ? 'password-error' : undefined}
                                    className={cn(
                                        'pl-9 pr-10 transition-colors',
                                        touched.password && errors.password && 'border-destructive focus-visible:ring-destructive'
                                    )}
                                    disabled={isLoading}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {formData.password && (
                                <div className="mt-2 space-y-1.5 animate-in fade-in duration-200">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={cn('h-full rounded-full transition-all duration-300', passwordStrengthInfo.bar)}
                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                            />
                                        </div>
                                        <span className={cn('text-xs font-semibold', passwordStrengthInfo.color)}>
                                            {passwordStrengthInfo.label}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                                        <span className={cn(passwordStrength >= 1 ? 'text-emerald-500 font-medium' : '')}>
                                            {passwordStrength >= 1 ? '✓' : '○'} 8+ chars
                                        </span>
                                        <span className={cn(passwordStrength >= 2 ? 'text-emerald-500 font-medium' : '')}>
                                            {passwordStrength >= 2 ? '✓' : '○'} Mixed case
                                        </span>
                                        <span className={cn(passwordStrength >= 3 ? 'text-emerald-500 font-medium' : '')}>
                                            {passwordStrength >= 3 ? '✓' : '○'} Number
                                        </span>
                                        <span className={cn(passwordStrength >= 4 ? 'text-emerald-500 font-medium' : '')}>
                                            {passwordStrength >= 4 ? '✓' : '○'} Special char
                                        </span>
                                    </div>
                                </div>
                            )}

                            {touched.password && errors.password && (
                                <p id="password-error" className="text-xs text-destructive font-medium flex items-center gap-1 mt-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1.5">
                            <label htmlFor="confirmPassword" className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                                Confirm New Password <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                <Input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    placeholder="Confirm your new password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    onBlur={() => handleBlur('confirmPassword')}
                                    aria-invalid={!!(touched.confirmPassword && errors.confirmPassword)}
                                    aria-describedby={touched.confirmPassword && errors.confirmPassword ? 'confirm-error' : undefined}
                                    className={cn(
                                        'pl-9 pr-10 transition-colors',
                                        touched.confirmPassword && errors.confirmPassword && 'border-destructive focus-visible:ring-destructive'
                                    )}
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    tabIndex={-1}
                                >
                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>

                            {touched.confirmPassword && errors.confirmPassword ? (
                                <p id="confirm-error" className="text-xs text-destructive font-medium flex items-center gap-1 mt-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.confirmPassword}
                                </p>
                            ) : isMatch ? (
                                <p className="text-xs text-emerald-500 font-medium flex items-center gap-1 mt-1">
                                    <CheckCircle className="h-3 w-3" />
                                    Passwords match
                                </p>
                            ) : null}
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            className="w-full gap-2 font-semibold shadow-md shadow-primary/20"
                            size="lg"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Updating Password...
                                </>
                            ) : (
                                <>
                                    <Rocket className="h-4 w-4" />
                                    Update Password
                                    <ArrowRight className="h-4 w-4 ml-auto" />
                                </>
                            )}
                        </Button>

                        <p className="text-center text-xs text-muted-foreground pt-2">
                            Remember your old password?{' '}
                            <Link href="/sign-in" className="text-primary hover:underline font-semibold">
                                Sign In
                            </Link>
                        </p>
                    </form>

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
                            Your security is protected with end-to-end password hashing
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ✅ FIXED: Export the page with Suspense boundary
export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center space-y-3">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
                    <p className="text-sm font-medium text-muted-foreground">Loading...</p>
                </div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}