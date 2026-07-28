'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  X,
  Check,
  Loader2,
  Send,
  User,
  Mail,
  Phone,
  FileText,
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  Users,
  Eye,
  Share2,
  Bookmark,
  BookmarkCheck,
  Heart,
  Flag,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Info,
  Shield,
  Sparkles,
  Zap,
  Award,
  Crown,
  Medal,
  Trophy,
  Star,
  ThumbsUp,
  MessageSquare,
  SendHorizontal,
  Paperclip,
  Upload,
  Cloud,
  File,
  Image,
  Video,
  Music,
  Archive,
  Folder,
  HardDrive,
  Download,
  Printer,
  Copy,
  ExternalLink,
  AtSign,
  Link as LinkIcon,
  Globe,
  Mail as MailIcon,
  Phone as PhoneIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Types
export interface ApplyModalProps {
  jobId: string;
  jobTitle: string;
  companyName: string;
  companySlug: string;
  applicationUrl?: string;
  referralUrl?: string;
  referenceId?: string;
  className?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApplySuccess?: () => void;
  onApplyError?: (error: string) => void;
  trackReferral?: boolean;
  variant?: 'default' | 'premium' | 'compact';
  autoOpen?: boolean;
}

export const ApplyModal = ({
  jobId,
  jobTitle,
  companyName,
  companySlug,
  applicationUrl,
  referralUrl,
  referenceId,
  className,
  trigger,
  open: controlledOpen,
  onOpenChange,
  onApplySuccess,
  onApplyError,
  trackReferral = true,
  variant = 'default',
  autoOpen = false,
}: ApplyModalProps) => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const supabase = createClient() as any;

  const [isOpen, setIsOpen] = useState(controlledOpen || false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showReferralInfo, setShowReferralInfo] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isCheckingApplication, setIsCheckingApplication] = useState(true);
  const [step, setStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    coverLetter: '',
    notes: '',
    resume: null as File | null,
    resumeUrl: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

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
        console.error('Error checking application:', error);
      } finally {
        setIsCheckingApplication(false);
      }
    };

    checkApplication();
  }, [user, jobId, supabase]);

  // Fetch user profile
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name, email, resume_url')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setUserProfile(data);
          setFormData(prev => ({
            ...prev,
            fullName: data.full_name || '',
            email: data.email || user.email || '',
            resumeUrl: data.resume_url || '',
          }));
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, [user, supabase]);

  // Auto-open modal
  useEffect(() => {
    if (autoOpen) {
      setIsOpen(true);
    }
  }, [autoOpen]);

  // Handle controlled open state
  useEffect(() => {
    if (controlledOpen !== undefined) {
      setIsOpen(controlledOpen);
    }
  }, [controlledOpen]);

  // Handle form changes
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle blur
  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field);
  };

  // Validate field
  const validateField = (field: string) => {
    const newErrors: Record<string, string> = {};

    switch (field) {
      case 'fullName':
        if (!formData.fullName.trim()) {
          newErrors.fullName = 'Full name is required';
        } else if (formData.fullName.trim().length < 2) {
          newErrors.fullName = 'Name must be at least 2 characters';
        }
        break;
      case 'email':
        if (!formData.email.trim()) {
          newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email address';
        }
        break;
      case 'coverLetter':
        if (!formData.coverLetter.trim()) {
          newErrors.coverLetter = 'Cover letter is required';
        } else if (formData.coverLetter.trim().length < 50) {
          newErrors.coverLetter = 'Cover letter must be at least 50 characters';
        }
        break;
    }

    setFormErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  // Validate form
  const validateForm = () => {
    const fields = ['fullName', 'email', 'coverLetter'];
    let isValid = true;

    fields.forEach(field => {
      const fieldValid = validateField(field);
      if (!fieldValid) isValid = false;
    });

    return isValid;
  };

  // Track referral click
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
      console.error('Error tracking referral:', error);
    }
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!user) {
      router.push(`/sign-in?redirect=/jobs/${jobId}`);
      return;
    }

    if (!validateForm()) {
      // Fixed: Using Option 2
      addError('Please fix the errors before continuing');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create application record
      const { data: application, error: applicationError } = await supabase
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
        })
        .select()
        .single();

      if (applicationError) throw applicationError;

      // Track referral
      if (referralUrl) {
        await trackReferralClick();
      }

      // Log activity
      await supabase
        .from('user_activity')
        .insert({
          user_id: user.id,
          action_type: 'job_applied',
          entity_type: 'job',
          entity_id: jobId,
          metadata: { job_title: jobTitle, company: companyName },
        });

      setIsSuccess(true);
      // Fixed: Using Option 2
      addSuccess('Application submitted successfully! 🎉');
      onApplySuccess?.();

      // Close modal after delay
      setTimeout(() => {
        setIsOpen(false);
        setIsSuccess(false);
        setStep(1);
        setFormData(prev => ({ ...prev, coverLetter: '', notes: '' }));
      }, 3000);

    } catch (error: any) {
      console.error('Error applying to job:', error);
      // Fixed: Using Option 2
      addError(error.message || 'Failed to submit application');
      onApplyError?.(error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle external application
  const handleExternalApply = async () => {
    if (!user) {
      router.push(`/sign-in?redirect=/jobs/${jobId}`);
      return;
    }

    setIsLoading(true);

    try {
      // Track application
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

      // Track referral
      if (referralUrl) {
        await trackReferralClick();
      }

      // Log activity
      await supabase
        .from('user_activity')
        .insert({
          user_id: user.id,
          action_type: 'job_applied',
          entity_type: 'job',
          entity_id: jobId,
          metadata: { job_title: jobTitle, company: companyName },
        });

      // Redirect to external application
      const targetUrl = referralUrl || applicationUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank');
      }

      // Fixed: Using Option 2
      addSuccess('Application started! You will be redirected to the employer\'s site.');
      onApplySuccess?.();

      // Close modal
      setIsOpen(false);

    } catch (error: any) {
      console.error('Error processing application:', error);
      // Fixed: Using Option 2
      addError(error.message || 'Failed to process application');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle close
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (onOpenChange) {
      onOpenChange(open);
    }
    if (!open) {
      setStep(1);
      setIsSuccess(false);
    }
  };

  // Check if application is external
  const isExternal = !!(applicationUrl || referralUrl);

  // Already applied state
  if (hasApplied) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-md overflow-hidden rounded-3xl border border-white/20 dark:border-white/10',
          'bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl shadow-2xl shadow-primary/10',
          className
        )}>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl font-bold tracking-tight">Already Applied</DialogTitle>
            <DialogDescription className="text-muted-foreground/90">
              You have already applied to this position
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/5">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <p className="text-foreground/90 font-medium">
              Your application for <span className="text-primary font-semibold">{jobTitle}</span> at <span className="font-semibold">{companyName}</span> has been submitted.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              The hiring team is reviewing your profile and will get back to you soon.
            </p>
          </div>
          <DialogFooter className="p-6 pt-2">
            <Button onClick={() => handleOpenChange(false)} className="w-full rounded-xl py-5 font-medium shadow-lg shadow-primary/20">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // Premium glassmorphism variant
  if (variant === 'premium') {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-2xl overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/15',
          className
        )}>
          {/* Header with glass gradient */}
          <div className="relative p-6 pb-5 bg-gradient-to-br from-primary/15 via-purple-500/10 to-transparent border-b border-white/10 dark:border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                Apply for {jobTitle}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground/90 mt-1">
                Complete the application steps below for {companyName}.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-6">
            {isSuccess ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-xl shadow-emerald-500/10">
                  <CheckCircle className="h-10 w-10 text-emerald-500 animate-bounce" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-2">Application Submitted! 🎉</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Your application for <span className="text-foreground font-semibold">{jobTitle}</span> at <span className="text-foreground font-semibold">{companyName}</span> has been sent successfully.
                </p>
                <Button className="mt-6 rounded-xl px-8 shadow-lg shadow-primary/25" onClick={() => handleOpenChange(false)}>
                  Close
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Progress Steps */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm',
                      step >= 1 ? 'bg-primary text-primary-foreground shadow-primary/30' : 'bg-muted text-muted-foreground'
                    )}>1</div>
                    <span className={cn(
                      'text-sm font-medium',
                      step >= 1 ? 'text-foreground' : 'text-muted-foreground'
                    )}>Your Details</span>
                  </div>
                  <div className="flex-1 h-1 bg-muted/60 rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-300 rounded-full" style={{ width: step >= 2 ? '100%' : '0%' }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm',
                      step >= 2 ? 'bg-primary text-primary-foreground shadow-primary/30' : 'bg-muted text-muted-foreground'
                    )}>2</div>
                    <span className={cn(
                      'text-sm font-medium',
                      step >= 2 ? 'text-foreground' : 'text-muted-foreground'
                    )}>Review & Send</span>
                  </div>
                </div>

                {step === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                          Full Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          value={formData.fullName}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fullName', e.target.value)}
                          onBlur={() => handleBlur('fullName')}
                          className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary', formErrors.fullName && 'border-destructive')}
                          placeholder="Jane Doe"
                          disabled={!user}
                        />
                        {touched.fullName && formErrors.fullName && (
                          <p className="text-xs text-destructive mt-1 font-medium">{formErrors.fullName}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                          Email <span className="text-destructive">*</span>
                        </label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('email', e.target.value)}
                          onBlur={() => handleBlur('email')}
                          className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary', formErrors.email && 'border-destructive')}
                          placeholder="jane@example.com"
                          disabled={!user}
                        />
                        {touched.email && formErrors.email && (
                          <p className="text-xs text-destructive mt-1 font-medium">{formErrors.email}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Phone (Optional)</label>
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('phone', e.target.value)}
                        className="rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary"
                        placeholder="+1 (555) 000-0000"
                        disabled={!user}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                        Cover Letter <span className="text-destructive">*</span>
                      </label>
                      <Textarea
                        value={formData.coverLetter}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('coverLetter', e.target.value)}
                        onBlur={() => handleBlur('coverLetter')}
                        className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary min-h-[120px] resize-none', formErrors.coverLetter && 'border-destructive')}
                        placeholder="Tell us why you're the ideal candidate for this position..."
                        disabled={!user}
                      />
                      <div className="flex justify-between items-center mt-1.5">
                        <span className="text-xs text-muted-foreground">Minimum 50 characters</span>
                        {touched.coverLetter && formErrors.coverLetter && (
                          <span className="text-xs text-destructive font-medium">{formErrors.coverLetter}</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Additional Notes (Optional)</label>
                      <Textarea
                        value={formData.notes}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('notes', e.target.value)}
                        className="rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary min-h-[70px] resize-none"
                        placeholder="Any extra info or portfolio links..."
                        disabled={!user}
                      />
                    </div>

                    <Button
                      onClick={() => setStep(2)}
                      className="w-full rounded-xl gap-2 py-6 font-semibold shadow-lg shadow-primary/20 mt-2"
                      disabled={isSubmitting || !user}
                    >
                      Continue to Review
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 backdrop-blur-sm flex items-center gap-3.5">
                      <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                        <Briefcase className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{jobTitle}</p>
                        <p className="text-sm text-muted-foreground">{companyName}</p>
                      </div>
                    </div>

                    {referralUrl && (
                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                        <Info className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                          This position features a referral link. Your application submission will be verified.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col gap-3 pt-2">
                      <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full gap-2 rounded-xl py-6 font-semibold shadow-lg shadow-primary/25"
                        size="lg"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting Application...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Submit Application
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setStep(1)}
                        className="w-full gap-2 rounded-xl text-muted-foreground hover:text-foreground"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Edit Details
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // External application view
  if (isExternal) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-md overflow-hidden rounded-3xl border border-white/20 dark:border-white/10',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/10',
          className
        )}>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl font-bold tracking-tight">Apply for {jobTitle}</DialogTitle>
            <DialogDescription className="text-muted-foreground/90">
              External application portal redirect
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-2 space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3.5">
              <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                  Redirecting to Employer Site
                </p>
                <p className="text-xs text-amber-600/90 dark:text-amber-400/80 mt-0.5">
                  You are about to leave our portal and complete your application directly on {companyName}'s career site.
                </p>
              </div>
            </div>
            {referralUrl && (
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <p className="text-xs font-medium text-primary">Tracked via verified referral link</p>
              </div>
            )}
          </div>
          <DialogFooter className="p-6 pt-2 flex-col sm:flex-row gap-2.5">
            <Button variant="ghost" onClick={() => handleOpenChange(false)} className="sm:flex-1 rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleExternalApply} disabled={isLoading} className="sm:flex-1 rounded-xl gap-2 shadow-lg shadow-primary/20">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Continue to Site
                  <ExternalLink className="h-4 w-4" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // Default variant glassmorphism modal
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn(
        'max-w-lg overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
        'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/15',
        className
      )}>
        <div className="p-6 pb-4 border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-transparent">
          <DialogTitle className="text-xl font-bold tracking-tight">Apply for {jobTitle}</DialogTitle>
          <DialogDescription className="text-muted-foreground/90 mt-0.5">
            Submit your candidate application to {companyName}.
          </DialogDescription>
        </div>

        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/5">
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">Application Submitted! 🎉</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Your application for {jobTitle} at {companyName} was submitted successfully.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {!user && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                      Sign in required
                    </p>
                    <p className="text-xs text-amber-600/90 dark:text-amber-400/80">
                      Please sign in to your account before submitting.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Full Name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={formData.fullName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fullName', e.target.value)}
                  onBlur={() => handleBlur('fullName')}
                  className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary', formErrors.fullName && 'border-destructive')}
                  placeholder="Full Name"
                  disabled={!user}
                />
                {touched.fullName && formErrors.fullName && (
                  <p className="text-xs text-destructive mt-1 font-medium">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Email <span className="text-destructive">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary', formErrors.email && 'border-destructive')}
                  placeholder="Email Address"
                  disabled={!user}
                />
                {touched.email && formErrors.email && (
                  <p className="text-xs text-destructive mt-1 font-medium">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Phone (Optional)</label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('phone', e.target.value)}
                  className="rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary"
                  placeholder="Phone Number"
                  disabled={!user}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Cover Letter <span className="text-destructive">*</span>
                </label>
                <Textarea
                  value={formData.coverLetter}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('coverLetter', e.target.value)}
                  onBlur={() => handleBlur('coverLetter')}
                  className={cn('rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary min-h-[100px] resize-none', formErrors.coverLetter && 'border-destructive')}
                  placeholder="Why are you a great match?"
                  disabled={!user}
                />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-muted-foreground">Min. 50 characters</span>
                  {touched.coverLetter && formErrors.coverLetter && (
                    <span className="text-xs text-destructive font-medium">{formErrors.coverLetter}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Additional Notes (Optional)</label>
                <Textarea
                  value={formData.notes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleChange('notes', e.target.value)}
                  className="rounded-xl bg-background/50 backdrop-blur-sm border-white/10 focus:border-primary min-h-[60px] resize-none"
                  placeholder="Anything else you want to share..."
                  disabled={!user}
                />
              </div>

              {referralUrl && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowReferralInfo(!showReferralInfo)}
                    className="text-xs font-medium text-primary hover:underline flex items-center gap-1.5"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    {showReferralInfo ? 'Hide' : 'View'} referral verification code
                  </button>
                </div>
              )}

              {showReferralInfo && referralUrl && (
                <div className="p-3.5 rounded-2xl bg-muted/40 border border-white/10 text-xs space-y-1">
                  <p className="font-semibold text-foreground">Referral Program Active</p>
                  <p className="text-muted-foreground">
                    Code: <span className="font-mono text-primary font-medium">{referenceId || 'N/A'}</span>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className={cn('p-6 pt-2 border-t border-white/10 bg-muted/20', isSuccess && 'justify-center')}>
          {!isSuccess && (
            <div className="flex items-center gap-3 w-full justify-end">
              <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={isSubmitting} className="rounded-xl">
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting || !user} className="rounded-xl gap-2 shadow-lg shadow-primary/20 px-6">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Application
                  </>
                )}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ApplyModal;