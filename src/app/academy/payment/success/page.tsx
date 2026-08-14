'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, Loader2 } from 'lucide-react';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const checkoutId = searchParams.get('session_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (checkoutId) {
      // Verify payment status
      verifyPayment();
    }
  }, [checkoutId]);

  const verifyPayment = async () => {
    try {
      const response = await fetch(`/api/academy/payment/verify?checkout_id=${checkoutId}`);
      const data = await response.json();
      
      if (data.success) {
        setStatus('success');
        // Redirect after delay
        setTimeout(() => {
          router.push('/dashboard/academy');
        }, 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center">
        {status === 'success' ? (
          <>
            <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto" />
            <h1 className="text-2xl font-bold mt-4">Payment Successful! 🎉</h1>
            <p className="text-muted-foreground mt-2">
              Your purchase has been confirmed. You now have access to your course/assessment.
            </p>
            <Button className="mt-6" onClick={() => router.push('/dashboard/academy')}>
              Go to My Academy
            </Button>
          </>
        ) : (
          <>
            <XCircle className="h-16 w-16 text-rose-500 mx-auto" />
            <h1 className="text-2xl font-bold mt-4">Payment Verification Failed</h1>
            <p className="text-muted-foreground mt-2">
              We couldn't verify your payment. Please contact support.
            </p>
            <Button className="mt-6" variant="outline" onClick={() => router.push('/academy')}>
              Browse Courses
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}