// app/academy/subscriptions/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

import {
  Crown,
  CheckCircle2,
  Loader2,
  Clock,
  Shield,
  Star,
  Gem,
  Diamond,
  ArrowUpRight,
  AlertCircle,
  X,
  CreditCard,
  PauseCircle,
  Sparkles,
  Zap,
  GraduationCap,
  Infinity,
  BadgeCheck,
  ChevronRight,
  Percent,
  Calendar,
  Timer,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

type IntervalType = 'monthly' | 'quarterly' | 'biannual' | 'yearly' | 'one_time';

interface SubscriptionPlan {
  id: string;
  product_id: string;
  name: string;
  description: string | null;
  features: string[];
  max_assessments_per_month: number;
  max_courses_per_month: number;
  is_active: boolean;
  price: number;
  currency: string;
  interval: IntervalType;
  trial_days: number;
}

interface UserSubscription {
  id: string;
  subscription_plan_id: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'paused';
  started_at: string;
  expires_at: string | null;
  assessments_used_this_month: number;
  assessments_limit: number;
  plan_name?: string;
}

// =============================================
// CONSTANTS
// =============================================

const INTERVAL_OPTIONS: {
  value: IntervalType;
  label: string;
  duration: string;
  badge: string;
  savings: number;
  months: number;
  icon: string;
  color: string;
}[] = [
  {
    value: 'monthly',
    label: 'Monthly',
    duration: '1 month',
    badge: '',
    savings: 0,
    months: 1,
    icon: '📅',
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  {
    value: 'quarterly',
    label: 'Quarterly',
    duration: '3 months',
    badge: 'Save 10%',
    savings: 10,
    months: 3,
    icon: '📆',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  {
    value: 'biannual',
    label: 'Biannual',
    duration: '6 months',
    badge: 'Save 15%',
    savings: 15,
    months: 6,
    icon: '📊',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  {
    value: 'yearly',
    label: 'Yearly',
    duration: '12 months',
    badge: 'Save 20%',
    savings: 20,
    months: 12,
    icon: '📈',
    color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
  {
    value: 'one_time',
    label: 'One-Time',
    duration: 'Lifetime',
    badge: 'Best Value',
    savings: 30,
    months: 99,
    icon: '💎',
    color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  },
];

// =============================================
// UTILITIES
// =============================================

const formatCurrency = (
  amount: number,
  currency: string = 'USD'
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getIntervalLabel = (interval: IntervalType): string => {
  const found = INTERVAL_OPTIONS.find((i) => i.value === interval);
  return found?.label || interval;
};

const getIntervalDuration = (interval: IntervalType): string => {
  const found = INTERVAL_OPTIONS.find((i) => i.value === interval);
  return found?.duration || '';
};

const getIntervalBadge = (interval: IntervalType): string => {
  const found = INTERVAL_OPTIONS.find((i) => i.value === interval);
  return found?.badge || '';
};

const getIntervalIcon = (interval: IntervalType): string => {
  const found = INTERVAL_OPTIONS.find((i) => i.value === interval);
  return found?.icon || '📅';
};

const getIntervalColor = (interval: IntervalType): string => {
  const found = INTERVAL_OPTIONS.find((i) => i.value === interval);
  return found?.color || 'bg-muted/20 text-muted-foreground border-border/40';
};

// =============================================
// MAIN CONTENT
// =============================================

function SubscriptionsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [userSubscription, setUserSubscription] =
    useState<UserSubscription | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [selectedPlan, setSelectedPlan] =
    useState<SubscriptionPlan | null>(null);

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // =============================================
  // FETCH DATA
  // =============================================

  const fetchData = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      // Fetch plans with their actual price data
      const { data: plansData, error: plansError } = await supabase
        .from('academy_subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('max_assessments_per_month', {
          ascending: true,
        });

      if (plansError) {
        console.error('Plans error:', plansError);
        throw plansError;
      }

      // Get prices for each plan
      const plansWithPrices = await Promise.all(
        (plansData || []).map(async (plan: any) => {
          const { data: priceData } = await supabase
            .from('academy_product_prices')
            .select('price, currency, interval, trial_days')
            .eq('product_id', plan.product_id)
            .eq('is_active', true)
            .maybeSingle();

          return {
            ...plan,
            price: priceData?.price || 29,
            currency: priceData?.currency || 'USD',
            interval: (priceData?.interval || 'monthly') as IntervalType,
            trial_days: priceData?.trial_days || 0,
            features: plan.features || [
              'Unlimited course access',
              'Premium support',
            ],
          };
        })
      );

      setPlans(plansWithPrices);

      // Fetch user's subscription
      const {
        data: subscriptionData,
        error: subscriptionError,
      } = await supabase
        .from('academy_subscriptions')
        .select(`
          *,
          academy_subscription_plans!subscription_plan_id (
            id,
            name,
            max_assessments_per_month
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      if (subscriptionError) {
        console.error(
          'Subscription error:',
          subscriptionError
        );
      }

      if (subscriptionData) {
        setUserSubscription({
          id: subscriptionData.id,
          subscription_plan_id:
            subscriptionData.subscription_plan_id,
          status: subscriptionData.status,
          started_at: subscriptionData.started_at,
          expires_at: subscriptionData.expires_at,
          assessments_used_this_month:
            subscriptionData.assessments_used_this_month || 0,
          assessments_limit:
            subscriptionData.assessments_limit || 10,
          plan_name:
            subscriptionData.academy_subscription_plans?.name ||
            'Premium Plan',
        });
      } else {
        setUserSubscription(null);
      }
    } catch (error: any) {
      console.error(
        'Error fetching subscriptions:',
        error
      );

      addError('Failed to load subscription data');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // =============================================
  // HANDLERS
  // =============================================

  const handleSubscribe = async (
    plan: SubscriptionPlan
  ) => {
    if (!user) {
      addError('Please sign in to subscribe');
      router.push('/sign-in');
      return;
    }

    setSelectedPlan(plan);
    setShowConfirmDialog(true);
  };

  const handleConfirmSubscription = async () => {
    if (!user || !selectedPlan) return;

    setIsProcessing(true);
    setShowConfirmDialog(false);

    try {
      const response = await fetch(
        '/api/academy/subscriptions/checkout',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            planId: selectedPlan.id,
            productId: selectedPlan.product_id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Failed to create subscription checkout'
        );
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error(
          'No checkout URL returned'
        );
      }
    } catch (error: any) {
      console.error(
        'Subscription error:',
        error
      );

      addError(
        error.message ||
          'Failed to start subscription'
      );

      setShowConfirmDialog(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!userSubscription) return;

    try {
      const response = await fetch(
        '/api/academy/subscriptions/cancel',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subscriptionId:
              userSubscription.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Failed to cancel subscription'
        );
      }

      addSuccess(
        'Subscription cancelled successfully'
      );

      await fetchData();
    } catch (error: any) {
      console.error(
        'Error cancelling subscription:',
        error
      );

      addError(
        error.message ||
          'Failed to cancel subscription'
      );
    }
  };

  // =============================================
  // STATUS BADGE
  // =============================================

  const getStatusBadge = () => {
    if (!userSubscription) return null;

    const config = {
      active: {
        label: 'Active',
        icon: CheckCircle2,
        className:
          'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      },
      cancelled: {
        label: 'Cancelled',
        icon: X,
        className:
          'bg-amber-500/10 text-amber-600 border-amber-500/20',
      },
      expired: {
        label: 'Expired',
        icon: Clock,
        className:
          'bg-rose-500/10 text-rose-600 border-rose-500/20',
      },
      past_due: {
        label: 'Past Due',
        icon: AlertCircle,
        className:
          'bg-rose-500/10 text-rose-600 border-rose-500/20',
      },
      paused: {
        label: 'Paused',
        icon: PauseCircle,
        className:
          'bg-blue-500/10 text-blue-600 border-blue-500/20',
      },
    };

    const status =
      config[userSubscription.status] ||
      config.active;

    const Icon = status.icon;

    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-full px-3 py-1 gap-1.5 font-semibold',
          status.className
        )}
      >
        <Icon className="h-3.5 w-3.5" />
        {status.label}
      </Badge>
    );
  };

  // =============================================
  // LOADING
  // =============================================

  if (isLoading) {
    return <SubscriptionsSkeleton />;
  }

  // =============================================
  // RENDER
  // =============================================

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">

      {/* =========================================
          PREMIUM BACKGROUND
      ========================================= */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[140px]" />

        <div className="absolute right-[-150px] top-[35%] h-[450px] w-[450px] rounded-full bg-violet-500/[0.045] blur-[120px]" />

        <div className="absolute bottom-[-180px] left-[-100px] h-[450px] w-[450px] rounded-full bg-sky-500/[0.04] blur-[120px]" />
      </div>

      {/* =========================================
          HERO
      ========================================= */}

      <section className="relative border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 lg:px-8 lg:pb-20 lg:pt-20">

          <div className="mx-auto max-w-3xl text-center">

            <Badge
              variant="outline"
              className="
                mb-5
                rounded-full
                border-primary/20
                bg-primary/[0.07]
                px-4
                py-2
                text-primary
                shadow-sm
              "
            >
              <Sparkles className="mr-2 h-4 w-4" />
              AI Seeker Academy
            </Badge>

            <h1 className="
              text-4xl
              font-black
              tracking-tight
              sm:text-5xl
              lg:text-6xl
            ">
              Invest in your
              <span className="
                ml-2
                bg-gradient-to-r
                from-primary
                via-primary/80
                to-violet-600
                bg-clip-text
                text-transparent
              ">
                next level
              </span>
            </h1>

            <p className="
              mx-auto
              mt-5
              max-w-2xl
              text-base
              leading-7
              text-muted-foreground
              sm:text-lg
            ">
              Unlock premium courses, assessments,
              certifications, and career opportunities
              designed to help you build skills that matter.
            </p>

            {/* Value props */}

            <div className="
              mt-8
              flex
              flex-wrap
              items-center
              justify-center
              gap-x-6
              gap-y-3
              text-sm
              text-muted-foreground
            ">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Flexible learning
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Career-focused
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Cancel anytime
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          CURRENT SUBSCRIPTION
      ========================================= */}

      {userSubscription && (
        <section className="relative mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">

          <Card className="
            relative
            overflow-hidden
            rounded-3xl
            border-primary/20
            bg-gradient-to-br
            from-primary/[0.08]
            via-card
            to-violet-500/[0.05]
            p-5
            shadow-xl
            shadow-primary/5
            sm:p-7
          ">

            <div className="
              pointer-events-none
              absolute
              right-[-80px]
              top-[-100px]
              h-[260px]
              w-[260px]
              rounded-full
              bg-primary/[0.08]
              blur-[70px]
            "/>

            <div className="
              relative
              flex
              flex-col
              gap-6
              lg:flex-row
              lg:items-center
              lg:justify-between
            ">

              <div className="flex items-start gap-4">

                <div className="
                  flex
                  h-14
                  w-14
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-primary/20
                  bg-primary/10
                  shadow-inner
                ">
                  <Crown className="h-7 w-7 text-primary" />
                </div>

                <div>

                  <div className="
                    mb-1.5
                    flex
                    flex-wrap
                    items-center
                    gap-2.5
                  ">
                    <h2 className="text-lg font-bold sm:text-xl">
                      {userSubscription.plan_name ||
                        'Premium Subscription'}
                    </h2>

                    {getStatusBadge()}
                  </div>

                  <p className="
                    text-sm
                    text-muted-foreground
                  ">
                    {userSubscription.assessments_used_this_month}{' '}
                    of{' '}
                    {userSubscription.assessments_limit}{' '}
                    assessments used this month
                  </p>

                  {userSubscription.expires_at && (
                    <p className="
                      mt-1
                      text-xs
                      text-muted-foreground
                    ">
                      Renews on{' '}
                      <span className="font-medium text-foreground/80">
                        {formatDate(
                          userSubscription.expires_at
                        )}
                      </span>
                    </p>
                  )}

                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                <Link href="/dashboard/academy">
                  <Button
                    variant="outline"
                    className="
                      w-full
                      rounded-xl
                      border-border/60
                      sm:w-auto
                    "
                  >
                    Academy Dashboard
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>

                <Button
                  variant="destructive"
                  onClick={handleCancelSubscription}
                  className="
                    rounded-xl
                    shadow-sm
                  "
                >
                  Cancel Subscription
                </Button>

              </div>
            </div>
          </Card>

        </section>
      )}

      {/* =========================================
          PLANS
      ========================================= */}

      <section className="
        relative
        mx-auto
        max-w-7xl
        px-4
        py-12
        sm:px-6
        lg:px-8
        lg:py-16
      ">

        <div className="mb-9 text-center">

          <h2 className="
            text-2xl
            font-bold
            tracking-tight
            sm:text-3xl
          ">
            Choose the plan that fits your goals
          </h2>

          <p className="
            mx-auto
            mt-2
            max-w-xl
            text-sm
            text-muted-foreground
            sm:text-base
          ">
            Start where you are. Upgrade when you're ready.
          </p>

        </div>

        <div className="
          grid
          grid-cols-1
          gap-6
          md:grid-cols-3
          lg:gap-7
        ">
          {plans.map((plan) => {

            const isPopular =
              plan.max_assessments_per_month === 10;

            const isCurrentPlan =
              userSubscription?.subscription_plan_id ===
              plan.id;

            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                isPopular={isPopular}
                isCurrentPlan={isCurrentPlan}
                onSubscribe={() =>
                  handleSubscribe(plan)
                }
              />
            );
          })}
        </div>

        {/* =========================================
            FREE TIER
        ========================================= */}

        <Card className="
          mt-8
          overflow-hidden
          rounded-3xl
          border-border/50
          bg-card/60
          p-6
          backdrop-blur-xl
          sm:p-8
        ">

          <div className="
            flex
            flex-col
            gap-6
            sm:flex-row
            sm:items-center
            sm:justify-between
          ">

            <div className="flex items-start gap-4">

              <div className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-muted
              ">
                <GraduationCap className="h-6 w-6" />
              </div>

              <div>
                <h3 className="font-bold">
                  Not ready to subscribe?
                </h3>

                <p className="
                  mt-1
                  max-w-xl
                  text-sm
                  leading-6
                  text-muted-foreground
                ">
                  Start learning for free. Explore
                  available courses and practice
                  assessments without a credit card.
                </p>
              </div>

            </div>

            <Link href="/academy/courses">
              <Button
                variant="outline"
                className="
                  w-full
                  rounded-xl
                  sm:w-auto
                "
              >
                Browse Free Courses
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>

          </div>
        </Card>

        {/* =========================================
            TRUST
        ========================================= */}

        <div className="
          mt-10
          flex
          flex-wrap
          items-center
          justify-center
          gap-x-8
          gap-y-4
          text-xs
          text-muted-foreground
        ">

          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Secure payments
          </div>

          <div className="flex items-center gap-2">
            <BadgeCheck className="h-4 w-4" />
            Premium learning
          </div>

          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Instant access
          </div>

          <div className="flex items-center gap-2">
            <Infinity className="h-4 w-4" />
            Learn at your pace
          </div>

        </div>

      </section>

      {/* =========================================
          CHECKOUT DIALOG
      ========================================= */}

      <Dialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
      >
        <DialogContent className="
          max-w-md
          overflow-hidden
          rounded-3xl
          border-border/50
          bg-card/95
          p-0
          shadow-2xl
          backdrop-blur-2xl
        ">

          <div className="
            border-b
            border-border/40
            bg-gradient-to-br
            from-primary/[0.08]
            to-transparent
            p-6
          ">

            <DialogHeader>

              <DialogTitle className="
                flex
                items-center
                gap-3
                text-xl
                font-bold
              ">

                <div className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-primary/10
                ">
                  <Crown className="h-5 w-5 text-primary" />
                </div>

                Confirm your plan

              </DialogTitle>

              <DialogDescription className="mt-2">
                Review your subscription before
                continuing to secure checkout.
              </DialogDescription>

            </DialogHeader>

          </div>

          {selectedPlan && (
            <div className="space-y-6 p-6">

              {/* Selected plan */}

              <div className="
                rounded-2xl
                border
                border-primary/20
                bg-primary/[0.04]
                p-5
              ">

                <div className="
                  flex
                  items-start
                  justify-between
                  gap-4
                ">

                  <div>
                    <p className="
                      text-xs
                      font-semibold
                      uppercase
                      tracking-wider
                      text-primary
                    ">
                      Selected plan
                    </p>

                    <h3 className="
                      mt-1
                      text-lg
                      font-bold
                    ">
                      {selectedPlan.name}
                    </h3>
                  </div>

                  <Badge
                    variant="outline"
                    className={cn(
                      'rounded-full border-primary/20 bg-primary/5 text-primary',
                      selectedPlan.interval !== 'monthly' && 'border-emerald-500/20 bg-emerald-500/5 text-emerald-500'
                    )}
                  >
                    {getIntervalLabel(selectedPlan.interval)}
                  </Badge>

                </div>

                <div className="
                  mt-5
                  flex
                  items-end
                  gap-1
                ">

                  <span className="
                    text-4xl
                    font-black
                    tracking-tight
                  ">
                    {formatCurrency(
                      selectedPlan.price,
                      selectedPlan.currency
                    )}
                  </span>

                  <span className="
                    pb-1
                    text-sm
                    text-muted-foreground
                  ">
                    / {getIntervalDuration(selectedPlan.interval)}
                  </span>

                </div>

                {getIntervalBadge(selectedPlan.interval) && (
                  <Badge className={cn(
                    'mt-2 text-[10px] font-bold px-2.5 py-0.5',
                    selectedPlan.interval === 'yearly' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                    selectedPlan.interval === 'biannual' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                    selectedPlan.interval === 'quarterly' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                    'bg-rose-500/10 text-rose-500 border-rose-500/20'
                  )}>
                    {getIntervalBadge(selectedPlan.interval)}
                  </Badge>
                )}

                {selectedPlan.description && (
                  <p className="
                    mt-3
                    text-sm
                    leading-6
                    text-muted-foreground
                  ">
                    {selectedPlan.description}
                  </p>
                )}

              </div>

              {/* Features */}

              <div>
                <p className="
                  mb-3
                  text-sm
                  font-semibold
                ">
                  What&apos;s included
                </p>

                <div className="space-y-2.5">

                  {selectedPlan.features.map(
                    (feature, index) => (
                      <div
                        key={index}
                        className="
                          flex
                          items-start
                          gap-2.5
                          text-sm
                        "
                      >
                        <CheckCircle2 className="
                          mt-0.5
                          h-4
                          w-4
                          shrink-0
                          text-emerald-500
                        " />

                        <span className="
                          text-muted-foreground
                        ">
                          {feature}
                        </span>
                      </div>
                    )
                  )}

                </div>
              </div>

              {/* Security */}

              <div className="
                flex
                items-start
                gap-3
                rounded-2xl
                border
                border-border/50
                bg-muted/30
                p-4
              ">

                <Shield className="
                  mt-0.5
                  h-4
                  w-4
                  shrink-0
                  text-primary
                " />

                <p className="
                  text-xs
                  leading-5
                  text-muted-foreground
                ">
                  You&apos;ll be redirected to{' '}
                  <strong className="text-foreground">
                    Lemon Squeezy
                  </strong>{' '}
                  for secure payment processing.
                  You can cancel your subscription
                  at any time.
                </p>

              </div>

            </div>
          )}

          <DialogFooter className="
            border-t
            border-border/40
            bg-muted/[0.15]
            p-6
          ">

            <Button
              variant="outline"
              onClick={() =>
                setShowConfirmDialog(false)
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={handleConfirmSubscription}
              disabled={isProcessing}
              className="
                rounded-xl
                bg-gradient-to-r
                from-primary
                to-primary/80
                px-6
                shadow-lg
                shadow-primary/20
              "
            >
              {isProcessing ? (
                <>
                  <Loader2 className="
                    mr-2
                    h-4
                    w-4
                    animate-spin
                  " />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="
                    mr-2
                    h-4
                    w-4
                  " />
                  Continue to Checkout
                </>
              )}
            </Button>

          </DialogFooter>

        </DialogContent>
      </Dialog>

    </main>
  );
}

// =============================================
// PLAN CARD
// =============================================

interface PlanCardProps {
  plan: SubscriptionPlan;
  isPopular: boolean;
  isCurrentPlan: boolean;
  onSubscribe: () => void;
}

function PlanCard({
  plan,
  isPopular,
  isCurrentPlan,
  onSubscribe,
}: PlanCardProps) {

  const isPremium =
    plan.max_assessments_per_month >= 10;

  const isStandard =
    plan.max_assessments_per_month >= 5;

  const Icon = isPremium
    ? Diamond
    : isStandard
      ? Gem
      : Star;

  const intervalBadge = getIntervalBadge(plan.interval);
  const intervalLabel = getIntervalLabel(plan.interval);
  const intervalDuration = getIntervalDuration(plan.interval);
  const intervalIcon = getIntervalIcon(plan.interval);

  return (
    <Card
      className={cn(
        `
          group
          relative
          flex
          flex-col
          overflow-hidden
          rounded-3xl
          border-border/50
          bg-card/70
          backdrop-blur-xl
          transition-all
          duration-300
          hover:-translate-y-1
          hover:border-primary/30
          hover:shadow-2xl
          hover:shadow-primary/[0.07]
        `,
        isPopular &&
          `
            border-primary/40
            shadow-xl
            shadow-primary/[0.08]
            md:-translate-y-2
            md:hover:-translate-y-3
          `,
        isCurrentPlan &&
          `
            border-emerald-500/30
            shadow-xl
            shadow-emerald-500/[0.06]
          `
      )}
    >

      {/* =======================================
          TOP ACCENT
      ======================================= */}

      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1',
          isPopular
            ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400'
            : isCurrentPlan
              ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
              : 'bg-gradient-to-r from-primary/40 to-primary/10'
        )}
      />

      {/* Popular */}

      {isPopular && (
        <div className="
          absolute
          right-4
          top-4
          z-10
        ">
          <Badge
            className="
              rounded-full
              border-0
              bg-gradient-to-r
              from-amber-500
              to-orange-500
              px-3
              py-1.5
              text-[11px]
              font-bold
              text-white
              shadow-lg
              shadow-orange-500/20
            "
          >
            <Sparkles className="mr-1 h-3 w-3" />
            Most Popular
          </Badge>
        </div>
      )}

      {/* Current */}

      {isCurrentPlan && (
        <div className="
          absolute
          left-4
          top-4
          z-10
        ">
          <Badge
            className="
              rounded-full
              border
              border-emerald-500/20
              bg-emerald-500/10
              px-3
              py-1.5
              text-[11px]
              font-bold
              text-emerald-600
            "
          >
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Current Plan
          </Badge>
        </div>
      )}

      <div className="
        flex
        flex-1
        flex-col
        p-6
        sm:p-7
      ">

        {/* =====================================
            ICON / NAME
        ===================================== */}

        <div className="
          flex
          items-start
          justify-between
          gap-4
        ">

          <div className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-2xl
            border
            border-border/50
            bg-muted/40
            transition-transform
            duration-300
            group-hover:scale-105
          ">
            <Icon
              className={cn(
                'h-6 w-6',
                isPremium
                  ? 'text-violet-500'
                  : isStandard
                    ? 'text-amber-500'
                    : 'text-blue-500'
              )}
            />
          </div>

          <div className="flex flex-col items-end gap-1">
            {isPopular && (
              <span className="
                text-xs
                font-medium
                text-muted-foreground
              ">
                Best value
              </span>
            )}
            {intervalBadge && (
              <Badge className={cn(
                'text-[9px] font-bold px-1.5 py-0',
                plan.interval === 'yearly' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                plan.interval === 'biannual' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                plan.interval === 'quarterly' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                'bg-rose-500/10 text-rose-500 border-rose-500/20'
              )}>
                {intervalBadge}
              </Badge>
            )}
          </div>

        </div>

        <div className="mt-5">

          <h3 className="
            text-xl
            font-bold
            tracking-tight
          ">
            {plan.name}
          </h3>

          {plan.description && (
            <p className="
              mt-1.5
              min-h-[40px]
              text-sm
              leading-5
              text-muted-foreground
            ">
              {plan.description}
            </p>
          )}

        </div>

        {/* =====================================
            PRICE
        ===================================== */}

        <div className="mt-7">

          <div className="
            flex
            items-baseline
            gap-1
          ">

            <span className="
              text-4xl
              font-black
              tracking-tight
              sm:text-5xl
            ">
              {formatCurrency(
                plan.price,
                plan.currency
              )}
            </span>

            <span className="
              text-sm
              text-muted-foreground
            ">
              / {intervalDuration}
            </span>

          </div>

          <div className="mt-1 text-xs text-muted-foreground">
            {intervalIcon} {intervalLabel} plan
          </div>

          {plan.trial_days > 0 && (
            <Badge
              variant="outline"
              className="
                mt-3
                rounded-full
                border-emerald-500/20
                bg-emerald-500/10
                text-emerald-600
              "
            >
              <CheckCircle2 className="mr-1 h-3 w-3" />
              {plan.trial_days} day free trial
            </Badge>
          )}

        </div>

        <Separator className="my-7 opacity-60" />

        {/* =====================================
            FEATURES
        ===================================== */}

        <div className="flex-1">

          <p className="
            mb-4
            text-xs
            font-bold
            uppercase
            tracking-wider
            text-muted-foreground
          ">
            Everything included
          </p>

          <div className="space-y-3">

            {plan.features.map(
              (feature, index) => (
                <div
                  key={index}
                  className="
                    flex
                    items-start
                    gap-3
                    text-sm
                  "
                >
                  <div className="
                    mt-0.5
                    flex
                    h-5
                    w-5
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-emerald-500/10
                  ">
                    <CheckCircle2 className="
                      h-3.5
                      w-3.5
                      text-emerald-500
                    " />
                  </div>

                  <span className="
                    leading-5
                    text-muted-foreground
                  ">
                    {feature}
                  </span>
                </div>
              )
            )}

          </div>

        </div>

        {/* =====================================
            CTA
        ===================================== */}

        <div className="mt-8">

          {isCurrentPlan ? (
            <Button
              variant="outline"
              disabled
              className="
                h-12
                w-full
                rounded-xl
                border-emerald-500/30
                bg-emerald-500/[0.04]
                font-semibold
                text-emerald-600
              "
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              You&apos;re on this plan
            </Button>
          ) : (
            <Button
              onClick={onSubscribe}
              className={cn(
                `
                  h-12
                  w-full
                  rounded-xl
                  font-semibold
                  shadow-lg
                  transition-all
                  duration-300
                `,
                isPopular
                  ? `
                    bg-gradient-to-r
                    from-amber-500
                    to-orange-500
                    shadow-orange-500/20
                    hover:shadow-orange-500/30
                  `
                  : `
                    bg-gradient-to-r
                    from-primary
                    to-primary/80
                    shadow-primary/20
                    hover:shadow-primary/30
                  `
              )}
            >
              <Crown className="mr-2 h-4 w-4" />
              Get Started
              <ArrowUpRight className="
                ml-1
                h-4
                w-4
                transition-transform
                group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
              " />
            </Button>
          )}

        </div>

      </div>
    </Card>
  );
}

// =============================================
// SKELETON
// =============================================

function SubscriptionsSkeleton() {
  return (
    <div className="min-h-screen bg-background">

      <div className="
        mx-auto
        max-w-7xl
        px-4
        py-14
        sm:px-6
        lg:px-8
      ">

        <div className="
          mx-auto
          max-w-2xl
          space-y-4
          text-center
        ">
          <Skeleton className="
            mx-auto
            h-8
            w-40
            rounded-full
          " />

          <Skeleton className="
            mx-auto
            h-14
            w-full
            max-w-lg
            rounded-xl
          " />

          <Skeleton className="
            mx-auto
            h-5
            w-full
            max-w-xl
            rounded-lg
          " />
        </div>

        <div className="
          mt-14
          grid
          grid-cols-1
          gap-6
          md:grid-cols-3
        ">
          {[0, 1, 2].map((index) => (
            <Skeleton
              key={index}
              className="
                h-[600px]
                rounded-3xl
              "
            />
          ))}
        </div>

      </div>
    </div>
  );
}

// =============================================
// ERROR BOUNDARY
// =============================================

export default function SubscriptionsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Subscriptions page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
     
<ComingSoonWrapper pageKey="subscriptions">
        <SubscriptionsContent />
      </ComingSoonWrapper>
    </ErrorBoundary>
  );
}