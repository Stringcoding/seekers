'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  CheckCircle2,
  Loader2,
  XCircle,
} from 'lucide-react';

import { ReceiptButton } from '@/components/payment/ReceiptButton';

// ============================================================
// PAYMENT SUCCESS CONTENT
// ============================================================

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const checkoutId = searchParams.get('session_id');

  const [status, setStatus] = useState<
    'loading' | 'success' | 'error'
  >('loading');

  const [purchaseId, setPurchaseId] = useState<string | null>(null);

  // ============================================================
  // VERIFY PAYMENT
  // ============================================================

  const verifyPayment = useCallback(async () => {
    if (!checkoutId) {
      setStatus('error');
      return;
    }

    try {
      const response = await fetch(
        `/api/academy/payment/verify?checkout_id=${encodeURIComponent(
          checkoutId
        )}`,
        {
          method: 'GET',
          cache: 'no-store',
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || 'Payment verification failed'
        );
      }

      setStatus('success');

      // Get purchase ID from whichever field your API returns
      const resolvedPurchaseId =
        data.purchaseId ??
        data.order?.purchase_id ??
        data.order?.id ??
        null;

      if (resolvedPurchaseId) {
        setPurchaseId(resolvedPurchaseId);
      }

      // Redirect after 3 seconds
      setTimeout(() => {
        router.push('/dashboard/academy');
      }, 3000);
    } catch (error) {
      console.error(
        'Payment verification error:',
        error
      );

      setStatus('error');
    }
  }, [checkoutId, router]);

  // ============================================================
  // VERIFY ON PAGE LOAD
  // ============================================================

  useEffect(() => {
    void verifyPayment();
  }, [verifyPayment]);

  // ============================================================
  // LOADING
  // ============================================================

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />

            <Loader2 className="relative h-16 w-16 animate-spin text-primary mx-auto" />
          </div>

          <div className="space-y-2">
            <p className="text-lg font-medium">
              Verifying your payment...
            </p>

            <p className="text-sm text-muted-foreground">
              Please wait while we confirm your purchase
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // SUCCESS
  // ============================================================

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
        <Card className="max-w-md w-full p-8 text-center shadow-2xl border-border/40 bg-card/95 backdrop-blur-xl">

          {/* Success Icon */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />

            <CheckCircle2 className="h-20 w-20 text-emerald-500 mx-auto relative" />
          </div>

          <h1 className="text-3xl font-bold mt-6 bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">
            Payment Successful! 🎉
          </h1>

          <p className="text-muted-foreground mt-3 leading-relaxed">
            Your purchase has been confirmed. You now have access
            to your course or assessment.
          </p>

          {/* Receipt */}
          {purchaseId && (
            <div className="mt-6">
              <ReceiptButton
                purchaseId={purchaseId}
                variant="outline"
                size="default"
                className="w-full"
              />
            </div>
          )}

          {/* Buttons */}
          <div className="space-y-3 mt-6">
            <Button
              className="w-full rounded-xl gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 bg-gradient-to-r from-primary to-primary/80"
              onClick={() =>
                router.push('/dashboard/academy')
              }
            >
              Go to My Academy

              <CheckCircle2 className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() =>
                router.push('/academy/courses')
              }
            >
              Browse More Courses
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            You will be redirected automatically in a few seconds...
          </p>
        </Card>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="max-w-md w-full p-8 text-center shadow-2xl border-border/40 bg-card/95 backdrop-blur-xl">

        {/* Error Icon */}
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-rose-500/20 animate-ping" />

          <XCircle className="h-20 w-20 text-rose-500 mx-auto relative" />
        </div>

        <h1 className="text-3xl font-bold mt-6 text-rose-500">
          Payment Verification Failed
        </h1>

        <p className="text-muted-foreground mt-3 leading-relaxed">
          We couldn&apos;t verify your payment. Please contact
          our support team for assistance.
        </p>

        <div className="space-y-3 mt-6">
          <Button
            className="w-full rounded-xl gap-2"
            variant="outline"
            onClick={() =>
              router.push('/academy')
            }
          >
            Browse Courses
          </Button>

          <Button
            className="w-full rounded-xl gap-2"
            variant="ghost"
            onClick={() =>
              router.push('/contact')
            }
          >
            Contact Support
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Reference: {checkoutId || 'N/A'}
        </p>
      </Card>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function PaymentSuccessSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">

        <div className="mx-auto h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />

        <p className="text-sm text-muted-foreground">
          Loading payment details...
        </p>

      </div>
    </div>
  );
}

// ============================================================
// PAGE
// ============================================================

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessSkeleton />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}