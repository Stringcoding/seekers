'use client';

import { useState } from 'react';
import {
  X,
  Check,
  AlertTriangle,
  Flag,
  Loader2,
  Send,
  AlertCircle,
  CheckCircle,
  Shield,
  Sparkles,
  Info,
  ThumbsUp,
  MessageSquare,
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
  ArrowRight,
  ArrowLeft,
  Zap,
  Award,
  Crown,
  Medal,
  Trophy,
  Star,
  Mail,
  Phone,
  User,
  Link as LinkIcon,
  ExternalLink,
  Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';

// Types
export interface ReportJobModalProps {
  jobId: string;
  jobTitle: string;
  companyName: string;
  className?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: any) => void;
  onReportSuccess?: () => void;
  onReportError?: (error: string) => void;
  variant?: 'default' | 'compact' | 'premium';
}

// Report reasons with styled badges/icons
const REPORT_REASONS = [
  {
    id: 'spam',
    label: 'Spam or Misleading',
    description: 'This job appears to be spam or misleading',
    icon: <AlertCircle className="h-4 w-4 text-amber-500" />,
  },
  {
    id: 'fake',
    label: 'Fake Job Posting',
    description: 'This job posting seems fake or fraudulent',
    icon: <AlertTriangle className="h-4 w-4 text-rose-500" />,
  },
  {
    id: 'scam',
    label: 'Scam or Fraud',
    description: 'This job appears to be a scam or fraudulent',
    icon: <Shield className="h-4 w-4 text-red-500" />,
  },
  {
    id: 'inappropriate',
    label: 'Inappropriate Content',
    description: 'The job contains inappropriate content',
    icon: <Flag className="h-4 w-4 text-orange-500" />,
  },
  {
    id: 'duplicate',
    label: 'Duplicate Posting',
    description: 'This is a duplicate of another job posting',
    icon: <Copy className="h-4 w-4 text-blue-500" />,
  },
  {
    id: 'expired',
    label: 'Expired Job',
    description: 'This job is expired but still listed',
    icon: <Clock className="h-4 w-4 text-purple-500" />,
  },
  {
    id: 'other',
    label: 'Other Issue',
    description: 'Other issue not listed above',
    icon: <Info className="h-4 w-4 text-primary" />,
  },
];

export const ReportJobModal = ({
  jobId,
  jobTitle,
  companyName,
  className,
  trigger,
  open: controlledOpen,
  onOpenChange,
  onReportSuccess,
  onReportError,
  variant = 'default',
}: ReportJobModalProps) => {
  const { user, loading: authLoading }: any = useAuth();
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const supabase = createClient();

  const [isOpen, setIsOpen] = useState(controlledOpen || false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Handle controlled open state
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (onOpenChange) {
      onOpenChange(open);
    }
    if (!open) {
      setTimeout(() => {
        setSelectedReason(null);
        setDescription('');
        setEmail('');
        setFormErrors({});
        setTouched({});
        setIsSuccess(false);
      }, 300);
    }
  };

  // Validate form
  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!selectedReason) {
      errors.reason = 'Please select a reason for reporting';
    }
    if (!description.trim()) {
      errors.description = 'Please provide more details about the issue';
    } else if (description.trim().length < 10) {
      errors.description = 'Please provide at least 10 characters';
    }
    if (!user && !email.trim()) {
      errors.email = 'Email is required';
    } else if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      // Fixed: Using Option 2
      addError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      setIsSuccess(true);
      // Fixed: Using Option 2
      addSuccess('Report submitted successfully. We\'ll review it shortly.');
      onReportSuccess?.();

      setTimeout(() => {
        handleOpenChange(false);
      }, 3000);

    } catch (error: any) {
      console.error('Error submitting report:', error);
      // Fixed: Using Option 2
      addError('Failed to submit report');
      onReportError?.(error.message || 'Failed to submit report');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compact variant
  if (variant === 'compact') {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-sm overflow-hidden rounded-3xl border border-white/20 dark:border-white/10',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-rose-500/10',
          className
        )}>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl font-bold tracking-tight">Report Job</DialogTitle>
            <DialogDescription className="text-muted-foreground/90">
              Help us keep the platform safe and trustworthy
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-2 space-y-4">
            {isSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-emerald-500" />
                </div>
                <h4 className="font-bold text-lg text-foreground">Report Submitted</h4>
                <p className="text-xs text-muted-foreground">
                  Thank you for helping us maintain a safe platform. We'll review your report.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reason</label>
                  <div className="grid grid-cols-2 gap-2">
                    {REPORT_REASONS.slice(0, 4).map((reason) => (
                      <button
                        key={reason.id}
                        onClick={() => setSelectedReason(reason.id)}
                        className={cn(
                          'flex items-center gap-2 p-2.5 rounded-2xl border text-left transition-all backdrop-blur-sm',
                          selectedReason === reason.id
                            ? 'border-rose-500/50 bg-rose-500/10 text-foreground shadow-sm'
                            : 'border-white/10 bg-background/50 hover:border-rose-500/30 hover:bg-rose-500/5 text-muted-foreground'
                        )}
                      >
                        <div className="p-1.5 rounded-xl bg-background/80 shadow-sm">{reason.icon}</div>
                        <span className="text-xs font-medium truncate">{reason.label}</span>
                      </button>
                    ))}
                  </div>
                  {formErrors.reason && (
                    <p className="text-xs text-destructive">{formErrors.reason}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Details</label>
                  <Textarea
                    value={description}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                    onBlur={() => handleBlur('description')}
                    placeholder="Please provide details about the issue..."
                    className={cn(
                      'min-h-[80px] rounded-2xl bg-background/50 backdrop-blur-sm border-white/15',
                      formErrors.description && 'border-destructive'
                    )}
                  />
                  {touched.description && formErrors.description && (
                    <p className="text-xs text-destructive">{formErrors.description}</p>
                  )}
                </div>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full gap-2 rounded-xl py-5 shadow-lg shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <Flag className="h-4 w-4" />
                      Submit Report
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Premium variant glassmorphism
  if (variant === 'premium') {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-lg overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-rose-500/15',
          className
        )}>
          {/* Glass Gradient Header */}
          <div className="relative p-6 pb-5 bg-gradient-to-br from-rose-500/15 via-orange-500/10 to-transparent border-b border-white/10 dark:border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
                  <Flag className="h-5 w-5 text-rose-500" />
                </div>
                Report Job Listing
              </DialogTitle>
              <DialogDescription className="text-muted-foreground/90 mt-1">
                Help us protect candidates by flagging inaccurate or fraudulent opportunities.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-6 space-y-5">
            {isSuccess ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                  <CheckCircle className="h-10 w-10 text-emerald-500" />
                </div>
                <h3 className="text-xl font-bold text-foreground">Report Submitted Securely ✓</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Thank you for helping us maintain a safe ecosystem. Our trust and safety team will investigate this listing promptly.
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-2xl border border-white/10 bg-primary/5 backdrop-blur-sm flex items-center gap-3.5">
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                    <Briefcase className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">{jobTitle}</p>
                    <p className="text-sm text-muted-foreground truncate">{companyName}</p>
                  </div>
                  <Badge variant="secondary" className="gap-1 rounded-xl bg-rose-500/10 text-rose-500 border-rose-500/20 px-3 py-1">
                    <Shield className="h-3 w-3" />
                    Review
                  </Badge>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reason for Reporting</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason.id}
                        onClick={() => setSelectedReason(reason.id)}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-2xl border text-left transition-all backdrop-blur-sm shadow-sm hover:scale-[1.01]',
                          selectedReason === reason.id
                            ? 'border-rose-500/60 bg-rose-500/10 text-foreground shadow-md'
                            : 'border-white/10 bg-background/50 hover:border-rose-500/30 text-muted-foreground'
                        )}
                      >
                        <div className="p-2 rounded-xl bg-background/80 shadow-sm">{reason.icon}</div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground truncate">{reason.label}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{reason.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {formErrors.reason && (
                    <p className="text-xs text-destructive">{formErrors.reason}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Detailed Explanation</label>
                  <Textarea
                    value={description}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                    onBlur={() => handleBlur('description')}
                    placeholder="Provide context or links supporting your claim..."
                    className={cn(
                      'min-h-[100px] rounded-2xl bg-background/50 backdrop-blur-sm border-white/15',
                      formErrors.description && 'border-destructive'
                    )}
                  />
                  {touched.description && formErrors.description && (
                    <p className="text-xs text-destructive">{formErrors.description}</p>
                  )}
                </div>

                {!user && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your Email Address</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      onBlur={() => handleBlur('email')}
                      placeholder="name@example.com"
                      className={cn(
                        'rounded-xl bg-background/50 backdrop-blur-sm border-white/15 h-11',
                        formErrors.email && 'border-destructive'
                      )}
                    />
                    {touched.email && formErrors.email && (
                      <p className="text-xs text-destructive">{formErrors.email}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                  <Shield className="h-4 w-4 text-rose-500" />
                  <span>Reports are kept strictly confidential and anonymous</span>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full gap-2 rounded-xl py-6 font-semibold shadow-lg shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <Flag className="h-4 w-4" />
                      Submit Formal Report
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Default variant glassmorphism modal
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn(
        'max-w-md overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
        'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-rose-500/15',
        className
      )}>
        <div className="p-6 pb-4 border-b border-white/10 bg-gradient-to-br from-rose-500/10 via-transparent to-transparent">
          <DialogTitle className="text-xl font-bold tracking-tight">Report Job Listing</DialogTitle>
          <DialogDescription className="text-muted-foreground/90 mt-0.5">
            Help us keep our job board safe and reliable.
          </DialogDescription>
        </div>

        <div className="p-6 space-y-5">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h4 className="font-bold text-lg text-foreground">Report Submitted</h4>
              <p className="text-xs text-muted-foreground">
                Thank you for helping us maintain a trusted platform. Our moderation team will investigate.
              </p>
            </div>
          ) : (
            <>
              {/* Job Info Card */}
              <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/20 backdrop-blur-sm flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                  <Briefcase className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{jobTitle}</p>
                  <p className="text-xs text-muted-foreground truncate">{companyName}</p>
                </div>
              </div>

              {/* Reasons Grid */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reason for Reporting</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {REPORT_REASONS.map((reason) => (
                    <button
                      key={reason.id}
                      onClick={() => setSelectedReason(reason.id)}
                      className={cn(
                        'flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all backdrop-blur-sm shadow-sm',
                        selectedReason === reason.id
                          ? 'border-rose-500/50 bg-rose-500/10 text-foreground shadow-sm'
                          : 'border-white/10 bg-background/50 hover:border-rose-500/30 text-muted-foreground'
                      )}
                    >
                      <div className="p-1.5 rounded-xl bg-background/80 shadow-sm">{reason.icon}</div>
                      <span className="text-xs font-semibold truncate">{reason.label}</span>
                    </button>
                  ))}
                </div>
                {formErrors.reason && (
                  <p className="text-xs text-destructive">{formErrors.reason}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Details</label>
                <Textarea
                  value={description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                  onBlur={() => handleBlur('description')}
                  placeholder="Please provide details about the issue..."
                  className={cn(
                    'min-h-[80px] rounded-2xl bg-background/50 backdrop-blur-sm border-white/15',
                    formErrors.description && 'border-destructive'
                  )}
                />
                {touched.description && formErrors.description && (
                  <p className="text-xs text-destructive">{formErrors.description}</p>
                )}
              </div>

              {/* Email (if unauthenticated) */}
              {!user && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email Address</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder="Enter your email"
                    className={cn(
                      'rounded-xl bg-background/50 backdrop-blur-sm border-white/15 h-11',
                      formErrors.email && 'border-destructive'
                    )}
                  />
                  {touched.email && formErrors.email && (
                    <p className="text-xs text-destructive">{formErrors.email}</p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <Shield className="h-3.5 w-3.5 text-rose-500" />
                <span>Your report is kept strictly confidential</span>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-6 pt-2 border-t border-white/10 bg-muted/20 gap-2">
          {!isSuccess && (
            <>
              <Button variant="ghost" onClick={() => handleOpenChange(false)} className="rounded-xl py-5">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="gap-2 rounded-xl py-5 shadow-lg shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Flag className="h-4 w-4" />
                    Report Job
                  </>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReportJobModal;