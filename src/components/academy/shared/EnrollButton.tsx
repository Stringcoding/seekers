'use client';

import { useState } from 'react';
import {
  Play,
  Lock,
  Eye,
  CreditCard,
  Crown,
  CheckCircle2,
  Shield,
  Loader2,
  DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';

// =============================================
// TYPES
// =============================================

export interface EnrollButtonProps {
  /** The ID of the course or assessment */
  resourceId: string;
  /** The type of resource (course or exam) */
  resourceType?: 'course' | 'exam';
  /** Whether the resource is free */
  isFree: boolean;
  /** The price of the resource */
  price: number;
  /** The currency of the price */
  currency: string;
  /** Whether the user is already enrolled */
  isEnrolled: boolean;
  /** Whether the user has completed the resource */
  isCompleted?: boolean;
  /** Whether the resource is paid */
  isPaid: boolean;
  /** Whether the user has already paid */
  hasPaid: boolean;
  /** Whether payment is needed */
  needsPayment: boolean;
  /** Callback for free enrollment */
  onEnroll?: () => void;
  /** Callback for continuing an enrolled resource */
  onContinue?: () => void;
  /** Callback for proceeding to checkout */
  onCheckout?: () => void;
  /** Whether a payment is being processed */
  isProcessing?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Button size */
  size?: 'sm' | 'default' | 'lg';
  /** Button variant */
  variant?: 'default' | 'outline' | 'ghost';
  /** Whether to show the payment dialog */
  showPaymentDialog?: boolean;
  /** Callback for payment dialog state changes */
  onPaymentDialogChange?: (open: boolean) => void;
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// =============================================
// MAIN COMPONENT
// =============================================

export function EnrollButton({
  resourceId,
  resourceType = 'course',
  isFree,
  price,
  currency,
  isEnrolled,
  isCompleted = false,
  isPaid,
  hasPaid,
  needsPayment,
  onEnroll,
  onContinue,
  onCheckout,
  isProcessing = false,
  className,
  size = 'default',
  variant = 'default',
  showPaymentDialog: externalShowDialog = false,
  onPaymentDialogChange,
}: EnrollButtonProps) {
  const [internalShowDialog, setInternalShowDialog] = useState(false);
  
  const showDialog = externalShowDialog || internalShowDialog;

  const handleDialogChange = (open: boolean) => {
    setInternalShowDialog(open);
    if (onPaymentDialogChange) {
      onPaymentDialogChange(open);
    }
  };

  const handleClick = () => {
    if (isEnrolled) {
      if (onContinue) onContinue();
      return;
    }

    if (isPaid && needsPayment) {
      handleDialogChange(true);
      return;
    }

    if (onEnroll) onEnroll();
  };

  const handleCheckoutConfirm = () => {
    handleDialogChange(false);
    if (onCheckout) onCheckout();
  };

  // Button text and styling
  const getButtonConfig = () => {
    if (isEnrolled) {
      return {
        text: isCompleted ? 'Review' : 'Continue',
        icon: isCompleted ? Eye : Play,
        color: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
      };
    }

    if (isPaid && needsPayment) {
      return {
        text: `Enroll - ${formatCurrency(price, currency)}`,
        icon: Lock,
        color: 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50',
      };
    }

    return {
      text: `Start Free ${resourceType === 'exam' ? 'Assessment' : 'Course'}`,
      icon: Play,
      color: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
    };
  };

  const config = getButtonConfig();

  const sizeClasses = {
    sm: 'h-8 text-xs px-3',
    default: 'h-10 text-sm px-4',
    lg: 'h-12 text-base px-6',
  };

  const variantClasses = {
    default: config.color,
    outline: 'border-border/40 hover:border-primary/30',
    ghost: 'text-muted-foreground hover:text-foreground hover:bg-muted/20',
  };

  const isDisabled = isProcessing || (isPaid && needsPayment && !onCheckout);

  return (
    <>
      <Button
        onClick={handleClick}
        disabled={isDisabled}
        variant={variant === 'default' ? 'default' : variant}
        className={cn(
          "gap-2 rounded-xl font-semibold shadow-lg transition-all",
          sizeClasses[size],
          variant === 'default' ? config.color : variantClasses[variant],
          className
        )}
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <config.icon className="h-4 w-4" />
            {config.text}
          </>
        )}
      </Button>

      {/* Payment Dialog */}
      <Dialog open={showDialog} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              Premium {resourceType === 'exam' ? 'Assessment' : 'Course'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You're about to enroll in a premium {resourceType === 'exam' ? 'assessment' : 'course'}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-5 bg-muted/20 rounded-2xl border border-border/40 space-y-2">
              <p className="font-bold text-base">
                {resourceType === 'exam' ? 'Assessment' : 'Course'} Enrollment
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1">
                  {formatCurrency(price, currency)}
                </Badge>
                <Badge variant="outline" className="rounded-full text-xs">
                  One-time payment
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Full access</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Certificate on completion</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Lifetime access</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                <span>Practice materials</span>
              </div>
            </div>

            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
              <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
              <span className="leading-relaxed">
                You'll be redirected to <strong>Lemon Squeezy</strong> to complete your payment securely.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => handleDialogChange(false)} 
              className="rounded-xl"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCheckoutConfirm}
              disabled={isProcessing}
              className="rounded-xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all min-w-[140px]"
            >
              {isProcessing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Proceed to Checkout
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// =============================================
// EXPORT
// =============================================

export default EnrollButton;