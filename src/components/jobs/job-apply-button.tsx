'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  Shield,
  ExternalLink,
  Send,
  Sparkles,
  Lock,
  User,
  Mail,
  Phone,
  FileText,
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

export interface JobApplyButtonProps {
  jobId: string;
  jobTitle: string;
  companyName: string;
  companySlug: string;
  applicationUrl?: string;
  referralUrl?: string;
  referenceId?: string;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'premium';
  size?: 'sm' | 'default' | 'lg';
  fullWidth?: boolean;
  onApplySuccess?: () => void;
  onApplyError?: (error: string) => void;
  trackReferral?: boolean;
}

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  coverLetter: string;
  notes: string;
}

// ============================================
// COMPONENT
// ============================================

export const JobApplyButton = ({
  jobId,
  jobTitle,
  companyName,
  companySlug,
  applicationUrl,
  referralUrl,
  referenceId,
  className,
  variant = 'default',
  size = 'default',
  fullWidth = false,
  onApplySuccess,
  onApplyError,
  trackReferral = true,
}: JobApplyButtonProps) => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showReferralInfo, setShowReferralInfo] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    phone: '',
    coverLetter: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [hasApplied, setHasApplied] = useState(false);
  const [isCheckingApplication, setIsCheckingApplication] = useState(true);

  // Check if user has already applied
  useEffect(() => {
    if (!user) {
      setIsCheckingApplication(false);
      return;
    }

    const checkApplication = async () => {
      try {
        const { data, error } = await supabase
          .from('applications')
          .select('id, status')
          .eq('user_id', user.id)
          .eq('job_id', jobId)
          .maybeSingle();

        if (error) throw error;
        setHasApplied(!!data);
      } catch (error) {
        console.error('Error checking application status:', error);
      } finally {
        setIsCheckingApplication(false);
      }
    };

    checkApplication();
  }, [user, jobId, supabase]);

  // Pre-fill profile data
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setFormData(prev => ({
            ...prev,
            fullName: data.full_name || '',
            email: user.email || '',
          }));
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchProfile();
  }, [user, supabase]);

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please provide a valid email';
    }
    if (!formData.coverLetter.trim()) {
      errors.coverLetter = 'Cover letter or pitch statement is required';
    } else if (formData.coverLetter.trim().length < 50) {
      errors.coverLetter = 'Must be at least 50 characters describing your fit';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const trackReferralClick = async () => {
    if (!trackReferral) return;

    try {
      await supabase
        .from('referral_clicks')
        .insert({
          job_id: jobId,
          user_id: user?.id || null,
          referral_code: referenceId || null,
          clicked_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Error recording referral tracking:', error);
    }
  };

  const handleApply = async () => {
    if (!user) {
      router.push(`/sign-in?redirect=/jobs/${jobId}`);
      return;
    }

    if (!validateForm()) {
      addError('Please resolve the errors before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: applicationError } = await supabase
        .from('applications')
        .insert({
          user_id: user.id,
          job_id: jobId,
          status: 'pending',
          referred: !!referralUrl,
          referral_code: referenceId || null,
          cover_letter: formData.coverLetter.trim(),
          notes: formData.notes.trim() || null,
          applied_at: new Date().toISOString(),
        });

      if (applicationError) throw applicationError;

      if (referralUrl) {
        await trackReferralClick();
      }

      await supabase
        .from('user_activity')
        .insert({
          user_id: user.id,
          action_type: 'applied_job',
          entity_type: 'job',
          entity_id: jobId,
          metadata: { job_title: jobTitle, company: companyName },
        });

      setIsSuccess(true);
      addSuccess('Application submitted successfully! 🎉');
      if (onApplySuccess) onApplySuccess();

      setTimeout(() => {
        setIsOpen(false);
        setIsSuccess(false);
        setFormData(prev => ({ ...prev, coverLetter: '', notes: '' }));
      }, 2500);

    } catch (error: any) {
      console.error('Error submitting application:', error);
      const msg = error.message || 'Failed to submit application';
      addError(msg);
      if (onApplyError) onApplyError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExternalApply = async () => {
    if (!user) {
      router.push(`/sign-in?redirect=/jobs/${jobId}`);
      return;
    }

    setIsLoading(true);

    try {
      const { error: applicationError } = await supabase
        .from('applications')
        .insert({
          user_id: user.id,
          job_id: jobId,
          status: 'pending',
          referred: !!referralUrl,
          referral_code: referenceId || null,
          applied_at: new Date().toISOString(),
        });

      if (applicationError) throw applicationError;

      if (referralUrl) {
        await trackReferralClick();
      }

      const targetUrl = referralUrl || applicationUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank');
      }

      addSuccess('Application recorded! Opening partner site...');
      if (onApplySuccess) onApplySuccess();

    } catch (error: any) {
      console.error('Error processing application:', error);
      addError(error.message || 'Failed to process application');
    } finally {
      setIsLoading(false);
    }
  };

  // State: Already Applied
  if (hasApplied) {
    return (
      <div className={cn('space-y-1.5', className)}>
        <Button
          variant="outline"
          size={size}
          className={cn(
            'gap-2 rounded-xl border-emerald-500/30 bg-emerald-500/10 text-emerald-400 backdrop-blur-md cursor-default',
            fullWidth && 'w-full',
            className
          )}
          disabled
        >
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          Application Submitted
        </Button>
        <p className="text-[11px] text-muted-foreground/70 text-center font-mono">
          You have already applied to this role.
        </p>
      </div>
    );
  }

  // State: Loading check
  if (isCheckingApplication || authLoading) {
    return (
      <div className={cn('space-y-2', className)}>
        <Button
          variant="outline"
          size={size}
          className={cn('rounded-xl border-white/10 bg-white/5 backdrop-blur-md text-muted-foreground', fullWidth && 'w-full', className)}
          disabled
        >
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          Checking status...
        </Button>
      </div>
    );
  }

  // Visual variants
  const variantStyles = {
    default: 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 rounded-xl transition-all hover:scale-[1.01] active:scale-[0.99]',
    outline: 'border border-white/10 bg-background/30 backdrop-blur-xl text-foreground hover:bg-white/10 hover:border-white/20 rounded-xl transition-all',
    ghost: 'text-primary hover:bg-primary/10 rounded-xl backdrop-blur-md transition-all',
    premium: 'bg-gradient-to-r from-primary via-purple-600 to-blue-600 text-white shadow-xl shadow-primary/20 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden',
  };

  const sizeStyles = {
    sm: 'h-9 px-3.5 text-xs font-medium',
    default: 'h-11 px-5 text-sm font-semibold',
    lg: 'h-12 px-7 text-base font-bold',
  };

  const isExternal = !!(applicationUrl || referralUrl);

  return (
    <div className={cn('space-y-2', className)}>
      {isExternal ? (
        /* External Application Route */
        <Button
          onClick={handleExternalApply}
          variant={variant}
          size={size}
          className={cn(
            'gap-2',
            variantStyles[variant],
            sizeStyles[size],
            fullWidth && 'w-full',
            className
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Redirecting...
            </>
          ) : (
            <>
              Apply on Partner Site
              <ExternalLink className="h-4 w-4 opacity-80" />
            </>
          )}
        </Button>
      ) : (
        /* Internal Glassmorphic Modal */
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              variant={variant}
              size={size}
              className={cn(
                'gap-2',
                variantStyles[variant],
                sizeStyles[size],
                fullWidth && 'w-full',
                className
              )}
            >
              Apply Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-lg w-[92vw] rounded-2xl border border-white/10 bg-background/80 backdrop-blur-2xl shadow-2xl overflow-hidden p-0 max-h-[90vh] flex flex-col">
            {/* Modal Ambient Backlight */}
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <DialogHeader className="p-6 pb-4 border-b border-white/10 relative z-10">
              <DialogTitle className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Apply for {jobTitle}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-1">
                Submit your profile and statement directly to the hiring team at <span className="text-foreground font-medium">{companyName}</span>.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 relative z-10 custom-scrollbar">
              {isSuccess ? (
                /* Success Message */
                <div className="text-center py-8 space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-2xl border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-xl flex items-center justify-center text-emerald-400">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Application Delivered! 🎉</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
                    Your credentials and response for <span className="text-foreground font-medium">{jobTitle}</span> have been sent successfully.
                  </p>
                </div>
              ) : (
                /* Form Inputs */
                <div className="space-y-4">
                  {!user && (
                    <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/10 backdrop-blur-md flex items-start gap-3">
                      <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="text-xs space-y-0.5">
                        <p className="font-semibold text-amber-300">Sign in required</p>
                        <p className="text-amber-400/80">You need an active session to track your application process.</p>
                      </div>
                    </div>
                  )}

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      value={formData.fullName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fullName', e.target.value)}
                      placeholder="e.g. Jane Doe"
                      disabled={!user}
                      className={cn(
                        'h-11 rounded-xl bg-white/5 border-white/10 backdrop-blur-md text-sm transition-all focus:border-primary/50',
                        formErrors.fullName && 'border-rose-500/50 focus:ring-rose-500/20'
                      )}
                    />
                    {formErrors.fullName && (
                      <p className="text-[11px] text-rose-400 mt-1">{formErrors.fullName}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('email', e.target.value)}
                      placeholder="jane@example.com"
                      disabled={!user}
                      className={cn(
                        'h-11 rounded-xl bg-white/5 border-white/10 backdrop-blur-md text-sm transition-all focus:border-primary/50',
                        formErrors.email && 'border-rose-500/50 focus:ring-rose-500/20'
                      )}
                    />
                    {formErrors.email && (
                      <p className="text-[11px] text-rose-400 mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      Phone Number <span className="text-muted-foreground font-normal">(Optional)</span>
                    </label>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('phone', e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      disabled={!user}
                      className="h-11 rounded-xl bg-white/5 border-white/10 backdrop-blur-md text-sm transition-all focus:border-primary/50"
                    />
                  </div>

                  {/* Cover Letter */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      Cover Letter / Fit Statement <span className="text-rose-400">*</span>
                    </label>
                    <Textarea
                      value={formData.coverLetter}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('coverLetter', e.target.value)}
                      placeholder="Briefly highlight relevant AI/Data project experience or why you are ideal for this domain..."
                      disabled={!user}
                      className={cn(
                        'min-h-[110px] rounded-xl bg-white/5 border-white/10 backdrop-blur-md text-sm transition-all focus:border-primary/50 leading-relaxed',
                        formErrors.coverLetter && 'border-rose-500/50 focus:ring-rose-500/20'
                      )}
                    />
                    {formErrors.coverLetter ? (
                      <p className="text-[11px] text-rose-400 mt-1">{formErrors.coverLetter}</p>
                    ) : (
                      <p className="text-[10px] text-muted-foreground/60">Minimum 50 characters.</p>
                    )}
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                      Additional Links / Notes <span className="text-muted-foreground font-normal">(Optional)</span>
                    </label>
                    <Textarea
                      value={formData.notes}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('notes', e.target.value)}
                      placeholder="Portfolio URLs, GitHub, or specialized certifications..."
                      disabled={!user}
                      className="min-h-[70px] rounded-xl bg-white/5 border-white/10 backdrop-blur-md text-sm transition-all focus:border-primary/50 leading-relaxed"
                    />
                  </div>

                  {/* Referral Information */}
                  {referralUrl && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setShowReferralInfo(!showReferralInfo)}
                        className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        {showReferralInfo ? 'Hide' : 'View'} active referral tracking code
                      </button>

                      {showReferralInfo && (
                        <div className="mt-2 p-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md text-xs text-muted-foreground space-y-1">
                          <p className="font-semibold text-foreground">Verified Referral Link</p>
                          <p>
                            Code: <span className="font-mono text-primary">{referenceId || 'DIRECT_REF'}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <DialogFooter className="p-4 bg-white/[0.02] border-t border-white/10 relative z-10 flex flex-row items-center justify-end gap-2">
              {!isSuccess && (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => setIsOpen(false)}
                    disabled={isSubmitting}
                    className="rounded-xl border border-white/5 hover:bg-white/10 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleApply}
                    disabled={isSubmitting || !user}
                    className="gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 text-xs font-semibold px-5 h-10"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        Submit Application
                      </>
                    )}
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Security Note */}
      {!isExternal && (
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/60 pt-1">
          <Lock className="h-3 w-3" />
          <span>Encrypted application dispatch</span>
        </div>
      )}
    </div>
  );
};

export default JobApplyButton;