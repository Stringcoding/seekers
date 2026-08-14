'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { XCircle } from 'lucide-react';

export default function PaymentCancelledPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center">
        <XCircle className="h-16 w-16 text-amber-500 mx-auto" />
        <h1 className="text-2xl font-bold mt-4">Payment Cancelled</h1>
        <p className="text-muted-foreground mt-2">
          Your payment was cancelled. No charges were made.
        </p>
        <div className="flex gap-3 mt-6 justify-center">
          <Button variant="outline" onClick={() => router.back()}>
            Go Back
          </Button>
          <Button onClick={() => router.push('/academy')}>
            Browse Courses
          </Button>
        </div>
      </Card>
    </div>
  );
}