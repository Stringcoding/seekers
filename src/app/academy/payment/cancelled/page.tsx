'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { XCircle, ArrowLeft, BookOpen } from 'lucide-react';

export default function PaymentCancelledPage() {
  const router = useRouter();

  const handleGoBack = () => {
    router.back();
  };

  const handleBrowseCourses = () => {
    router.push('/academy');
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-amber-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-10 w-[400px] h-[400px] bg-primary/5 blur-[100px] rounded-full" />
      </div>

      <Card className="max-w-md w-full p-8 text-center shadow-2xl border-border/40 bg-card/95 backdrop-blur-xl">

        {/* Cancelled Icon */}
        <div className="relative mx-auto w-fit">
          <div className="absolute inset-0 rounded-full bg-amber-500/20 animate-ping" />

          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10">
            <XCircle className="h-16 w-16 text-amber-500" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold mt-6">
          Payment Cancelled
        </h1>

        {/* Description */}
        <p className="text-muted-foreground mt-3 leading-relaxed">
          Your payment was cancelled and no charges were made.
          You can return to your previous page or continue
          browsing our Academy courses.
        </p>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
          <Button
            variant="outline"
            className="w-full rounded-xl gap-2"
            onClick={handleGoBack}
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>

          <Button
            className="w-full rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/20"
            onClick={handleBrowseCourses}
          >
            <BookOpen className="h-4 w-4" />
            Browse Courses
          </Button>
        </div>

        {/* Help Text */}
        <p className="text-xs text-muted-foreground mt-6">
          Changed your mind? No problem. Your account and
          existing purchases remain unchanged.
        </p>
      </Card>
    </main>
  );
}