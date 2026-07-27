'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    MailCheck,
    CheckCircle,
    AlertCircle,
    Shield,
    Users,
    Briefcase,
    Loader2,
    ArrowRight,
    Mail,
    RefreshCw,
    Clock,
    Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // ✅ FIXED: Use individual toast methods
    const { addSuccess, addError } = useToast();
    const supabase = createClient();

    const [isLoading, setIsLoading] = useState(true);
    const [isVerified, setIsVerified] = useState(false);
    const [isError, setIsError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isResending, setIsResending] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [email, setEmail] = useState<string | null>(null);

    // Cooldown countdown timer effect
    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = setInterval(() => {
            setResendCooldown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    // Check verification status on mount
    useEffect(() => {
        const verifyEmail = async () => {
            try {
                // Parse Hash parameters (standard Supabase redirect format)
                const hashParams = typeof window !== 'undefined'
                    ? new URLSearchParams(window.location.hash.substring(1))
                    : new URLSearchParams();

                // Check for PKCE Code or standard Tokens
                const code = searchParams.get('code');
                const accessToken = searchParams.get('access_token') || hashParams.get('access_token');
                const refreshToken = searchParams.get('refresh_token') || hashParams.get('refresh_token');
                const type = searchParams.get('type') || hashParams.get('type');
                const error = searchParams.get('error') || hashParams.get('error');
                const errorDescription = searchParams.get('error_description') || hashParams.get('error_description');

                // Handle URL error payloads
                if (error) {
                    setIsError(true);
                    setErrorMessage(errorDescription || 'Verification failed. The link may be invalid or expired.');
                    setIsLoading(false);
                    return;
                }

                // 1. PKCE Code Exchange Flow
                if (code) {
                    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
                    if (exchangeError) {
                        setIsError(true);
                        setErrorMessage(exchangeError.message || 'Failed to exchange verification code.');
                        setIsLoading(false);
                        return;
                    }
                    setIsVerified(true);
                    addSuccess('Email verified successfully! You can now sign in.');
                    setIsLoading(false);
                    return;
                }

                // 2. Implicit / Direct Token Flow
                if (accessToken && refreshToken && (type === 'signup' || type === 'email_verification')) {
                    const { error: sessionError } = await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    });

                    if (sessionError) {
                        setIsError(true);
                        setErrorMessage(sessionError.message || 'Failed to verify email. Please try again.');
                        setIsLoading(false);
                        return;
                    }

                    setIsVerified(true);
                    addSuccess('Email verified successfully! You can now sign in.');
                    setIsLoading(false);
                    return;
                }

                // 3. Check existing active session
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user?.email_confirmed_at) {
                    setIsVerified(true);
                    setIsLoading(false);
                    return;
                }

                // 4. Fallback check for stored email
                const storedEmail = localStorage.getItem('ai-seeker-verification-email');
                if (storedEmail) {
                    setEmail(storedEmail);
                }

                setIsLoading(false);
            } catch (err: any) {
                console.error('Verification error:', err);
                setIsError(true);
                setErrorMessage(err.message || 'An unexpected error occurred during verification.');
                setIsLoading(false);
            }
        };

        verifyEmail();
    }, [searchParams, supabase.auth, addSuccess]);

    // Handle resend email
    const handleResendVerification = async () => {
        const emailToSend = email || localStorage.getItem('ai-seeker-verification-email');

        if (!emailToSend) {
            addError('Please enter your email address to resend the verification link.');
            return;
        }

        setIsResending(true);

        try {
            const { error } = await supabase.auth.resend({
                type: 'signup',
                email: emailToSend,
                options: {
                    emailRedirectTo: `${window.location.origin}/verify-email`,
                },
            });

            if (error) {
                addError(error.message || 'Failed to resend verification email.');
                setIsResending(false);
                return;
            }

            addSuccess('Verification email resent! Please check your inbox.');
            setResendCooldown(60);
            setIsResending(false);
        } catch (err: any) {
            addError(err.message || 'An unexpected error occurred.');
            setIsResending(false);
        }
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        localStorage.setItem('ai-seeker-verification-email', e.target.value);
    };

    const formatCooldown = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Verifying your email...</p>
                </div>
            </div>
        );
    }

    if (isVerified) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="w-full max-w-md text-center">
                    <div className="w-24 h-24 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
                        <CheckCircle className="h-14 w-14 text-emerald-500" />
                    </div>
                    <h1 className="text-3xl font-bold mb-3">Email Verified! ✅</h1>
                    <p className="text-muted-foreground text-lg mb-6">
                        Your email has been successfully verified. You can now sign in to your account and start exploring AI training opportunities.
                    </p>
                    <Link href="/sign-in">
                        <Button size="lg" className="gap-2">
                            <ArrowRight className="h-5 w-5" />
                            Sign In Now
                        </Button>
                    </Link>
                    <div className="mt-6 p-4 rounded-xl bg-muted/30 border">
                        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Users className="h-4 w-4 text-primary" />
                                10K+ Members
                            </span>
                            <span className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4 text-primary" />
                                1,622+ Jobs
                            </span>
                            <span className="flex items-center gap-1">
                                <Shield className="h-4 w-4 text-primary" />
                                Secure
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4">
                <div className="w-full max-w-md text-center">
                    <div className="w-24 h-24 mx-auto rounded-full bg-destructive/10 flex items-center justify-center mb-6">
                        <AlertCircle className="h-14 w-14 text-destructive" />
                    </div>
                    <h1 className="text-3xl font-bold mb-3">Verification Failed</h1>
                    <p className="text-muted-foreground text-lg mb-2">
                        {errorMessage || 'The verification link is invalid or has expired.'}
                    </p>
                    <p className="text-sm text-muted-foreground mb-6">
                        Don't worry! You can request a new verification email below.
                    </p>

                    <div className="space-y-4">
                        <div className="p-6 rounded-xl bg-muted/30 border">
                            <div className="flex items-center gap-2 mb-4">
                                <Mail className="h-5 w-5 text-primary" />
                                <h3 className="font-semibold">Resend Verification Email</h3>
                            </div>
                            <div className="space-y-3">
                                <Input
                                    type="email"
                                    placeholder="Enter your email address"
                                    value={email || ''}
                                    onChange={handleEmailChange}
                                    className="w-full"
                                />
                                <Button
                                    onClick={handleResendVerification}
                                    disabled={resendCooldown > 0 || isResending}
                                    className="w-full gap-2"
                                >
                                    {isResending ? (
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
                                            <RefreshCw className="h-4 w-4" />
                                            Resend Verification Email
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link href="/sign-in">
                                <Button variant="outline" className="gap-2">
                                    <ArrowRight className="h-4 w-4" />
                                    Back to Sign In
                                </Button>
                            </Link>
                            <Link href="/contact">
                                <Button variant="ghost" className="gap-2">
                                    Contact Support
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-left">
                        <Info className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-amber-600 dark:text-amber-400">
                            Didn't receive the email? Check your spam folder or request a new verification email above.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Default state - check email instruction
    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
            <div className="w-full max-w-md text-center">
                <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <MailCheck className="h-14 w-14 text-primary" />
                </div>
                <h1 className="text-3xl font-bold mb-3">Check Your Email</h1>
                <p className="text-muted-foreground text-lg mb-2">
                    We've sent a verification link to your email address.
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                    Click the link in the email to verify your account and start using AI Seeker.
                </p>

                <div className="space-y-4">
                    <div className="p-6 rounded-xl bg-muted/30 border">
                        <div className="flex items-center gap-2 mb-4">
                            <Mail className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">Didn't receive the email?</h3>
                        </div>
                        <div className="space-y-3">
                            <Input
                                type="email"
                                placeholder="Enter your email address"
                                value={email || ''}
                                onChange={handleEmailChange}
                                className="w-full"
                            />
                            <Button
                                onClick={handleResendVerification}
                                disabled={resendCooldown > 0 || isResending}
                                className="w-full gap-2"
                            >
                                {isResending ? (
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
                                        <RefreshCw className="h-4 w-4" />
                                        Resend Verification Email
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link href="/sign-in">
                            <Button variant="outline" className="gap-2">
                                Back to Sign In
                            </Button>
                        </Link>
                        <Link href="/contact">
                            <Button variant="ghost" className="gap-2">
                                Contact Support
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="mt-6 p-4 rounded-xl bg-muted/30 border">
                    <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Shield className="h-4 w-4 text-primary" />
                            Secure
                        </span>
                        <span className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-primary" />
                            10K+ Members
                        </span>
                        <span className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4 text-primary" />
                            1,622+ Jobs
                        </span>
                    </div>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-left">
                    <Info className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-600 dark:text-amber-400">
                        If you don't see the email in your inbox, check your spam or junk folder. You can request a new email above.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-background flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}