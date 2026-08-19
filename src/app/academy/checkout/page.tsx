'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  Suspense,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PaymentMethodSelector } from '@/components/payment/PaymentMethodSelector';
import { 

  ArrowLeft, 
  ShoppingBag, 
  Shield, 
  CreditCard, 
  Lock,
  CheckCircle2,
  Loader2,
  BookOpen,
  FileText,
  Crown
} from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { cn } from '@/lib/utils/cn';

// =============================================
// TYPES
// =============================================

interface CheckoutItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  type: 'course' | 'assessment' | 'subscription';
  image?: string;
}

// =============================================
// MAIN COMPONENT
// =============================================

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();

  // Get checkout data from URL params
  const itemId = searchParams.get('itemId');
  const itemType = searchParams.get('type') as 'course' | 'assessment' | 'subscription' || 'course';
  
  // State
  const [selectedMethod, setSelectedMethod] = useState<string>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutItem, setCheckoutItem] = useState<CheckoutItem | null>(null);
  
  // Use ref to prevent double-fetching
  const fetchedRef = useRef(false);

  // ============================================
  // FETCH CHECKOUT ITEM
  // ============================================

  const fetchCheckoutItem = useCallback(async () => {
    if (!itemId) {
      addError('No item selected for checkout');
      router.push('/academy');
      return;
    }

    try {
      setIsLoading(true);
      // Fetch item details based on type
      const endpoint = `/api/academy/checkout/item?itemId=${itemId}&type=${itemType}`;
      const response = await fetch(endpoint);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load checkout item');
      }

      setCheckoutItem(data.item);
    } catch (error: any) {
      console.error('Error loading checkout item:', error);
      addError(error.message || 'Failed to load checkout details');
      router.push('/academy');
    } finally {
      setIsLoading(false);
    }
  }, [itemId, itemType, router, addError]);

  // ============================================
  // EFFECT - Using a different approach to avoid ESLint warning
  // ============================================

  useEffect(() => {
    // Prevent double-fetching on strict mode
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      // Use a timeout to break the synchronous state update chain
      const timer = setTimeout(() => {
        fetchCheckoutItem();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [fetchCheckoutItem]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleCheckout = async () => {
    if (!user) {
      addError('Please sign in to complete your purchase');
      router.push('/sign-in');
      return;
    }

    if (!checkoutItem) {
      addError('No item to purchase');
      return;
    }

    setIsProcessing(true);

    try {
      // Process payment with selected method
      const response = await fetch('/api/academy/checkout', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: checkoutItem.id,
          itemType: checkoutItem.type,
          paymentMethod: selectedMethod,
          userId: user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Payment processing failed');
      }

      // Handle different payment methods
      if (selectedMethod === 'card' && data.checkoutUrl) {
        // Redirect to payment gateway
        window.location.href = data.checkoutUrl;
      } else if (selectedMethod === 'wallet' && data.success) {
        // Wallet payment success
        addSuccess('Payment successful!');
        router.push('/academy/payment/success');
      } else {
        // Redirect to success page
        router.push('/academy/payment/success?session_id=' + data.sessionId);
      }

    } catch (error: any) {
      console.error('Checkout error:', error);
      addError(error.message || 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <div className="space-y-2">
            <p className="text-lg font-medium">Loading checkout...</p>
            <p className="text-sm text-muted-foreground">Please wait while we prepare your order</p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
      </div>

      <div className="container max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/academy">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-3">
                <ShoppingBag className="h-6 w-6 text-primary" />
                Checkout
              </h1>
              <p className="text-sm text-muted-foreground">
                Complete your purchase securely
              </p>
            </div>
          </div>
          <Badge variant="outline" className="gap-2 bg-primary/5">
            <Shield className="h-3 w-3" />
            Secure Checkout
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Payment Method */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 bg-card/95 backdrop-blur-xl border-border/40 shadow-xl">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Method
              </h2>
              
              <PaymentMethodSelector
                selectedMethod={selectedMethod}
                onSelect={setSelectedMethod}
                amount={checkoutItem?.price || 0}
                currency={checkoutItem?.currency || 'USD'}
                showSaveCard={true}
                isLoading={isProcessing}
              />

              <Separator className="my-6" />

              {/* Security Notice */}
              <div className="flex items-start gap-3 text-sm text-muted-foreground bg-primary/5 p-4 rounded-xl border border-primary/10">
                <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-foreground">Secure Payment</p>
                  <p>Your payment information is encrypted and secure. We never store your full card details.</p>
                </div>
              </div>
            </Card>

            {/* Order Summary (Mobile) */}
            <div className="lg:hidden">
              <OrderSummaryCard item={checkoutItem} />
            </div>
          </div>

          {/* Sidebar - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <OrderSummaryCard item={checkoutItem} />
              
              {/* Checkout Button */}
              <Button
                className="w-full mt-4 rounded-xl gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 bg-gradient-to-r from-primary to-primary/80"
                onClick={handleCheckout}
                disabled={isProcessing || !checkoutItem}
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Pay {checkoutItem ? formatCurrency(checkoutItem.price, checkoutItem.currency) : ''}
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-3">
                By clicking pay, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// ORDER SUMMARY CARD
// =============================================

function OrderSummaryCard({ item }: { item: CheckoutItem | null }) {
  if (!item) {
    return (
      <Card className="p-6 bg-card/95 backdrop-blur-xl border-border/40 shadow-xl">
        <div className="text-center text-muted-foreground">
          <p>No item selected</p>
        </div>
      </Card>
    );
  }

  const subtotal = item.price;
  const tax = subtotal * 0.10; // 10% tax (adjust as needed)
  const total = subtotal + tax;

  // Get the appropriate icon based on item type
  const getIcon = () => {
    switch (item.type) {
      case 'course':
        return <BookOpen className="h-6 w-6 text-primary" />;
      case 'assessment':
        return <FileText className="h-6 w-6 text-primary" />;
      case 'subscription':
        return <Crown className="h-6 w-6 text-primary" />;
      default:
        return <ShoppingBag className="h-6 w-6 text-primary" />;
    }
  };

  return (
    <Card className="p-6 bg-card/95 backdrop-blur-xl border-border/40 shadow-xl">
      <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

      <div className="space-y-4">
        {/* Item */}
        <div className="flex items-start gap-3 p-3 bg-muted/20 rounded-xl border border-border/20">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{item.name}</p>
            {item.description && (
              <p className="text-sm text-muted-foreground truncate">{item.description}</p>
            )}
            <Badge variant="outline" className="mt-1 text-xs">
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Badge>
          </div>
          <p className="font-semibold">{formatCurrency(item.price, item.currency)}</p>
        </div>

        <Separator />

        {/* Pricing Breakdown */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(subtotal, item.currency)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax (10%)</span>
            <span>{formatCurrency(tax, item.currency)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Processing Fee</span>
            <span className="text-emerald-500">Free</span>
          </div>
        </div>

        <Separator />

        {/* Total */}
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold">Total</span>
          <span className="text-2xl font-bold text-primary">
            {formatCurrency(total, item.currency)}
          </span>
        </div>

        {/* Payment Method Badge */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/10 p-2 rounded-lg">
          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          <span>Secure payment via Lemon Squeezy</span>
        </div>
      </div>
    </Card>
  );
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};


// =============================================
// CHECKOUT SKELETON
// =============================================

function CheckoutSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
      <div className="text-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />

        <div className="space-y-2">
          <p className="text-lg font-medium">
            Loading checkout...
          </p>

          <p className="text-sm text-muted-foreground">
            Please wait while we prepare your order
          </p>
        </div>
      </div>
    </div>
  );
}

// =============================================
// PAGE EXPORT
// =============================================

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent />
    </Suspense>
  );
}