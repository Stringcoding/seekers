'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Crown,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Sparkles,
  Zap,
  Rocket,
  Users,
  Target,
  BookOpen,
  Award,
  Calendar,
  Clock,
  ChevronLeft,
  Shield,
  Star,
  Gem,
  Diamond,
  TrendingUp,
  BarChart3,
  Trophy,
  Medal,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2,
  Settings,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck,
  FileX,
  FileSearch,
  FileText,
  FileSpreadsheet as FileSpreadsheetIcon,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Play,
  Eye,
  Info,
  AlertCircle,
  Sparkles as SparklesIcon,
  Crown as CrownIcon,
  Zap as ZapIcon,
  Flame,
  Rocket as RocketIcon,
  Coffee,
  Target as TargetIcon,
  Users as UsersIcon,
  Award as AwardIcon,
  Search,
  Filter,
  X,
  RefreshCw,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  DollarSign,
  CreditCard,
  ShoppingBag,
  ExternalLink,
  Mail,
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Github,
  MessageSquare,
  Globe,
  MapPin,
  Phone,
  User,
  HelpCircle,
  AlertTriangle,
  Check,
  Copy,
  Share2,
  Download,
  Trash2,
  Edit,
  MoreVertical,
  MoreHorizontal,
  PlusCircle,
  MinusCircle,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  BarChart as BarChartIcon,
  PieChart,
  LineChart,
  Activity as ActivityIcon,
  Database,
  Cloud,
  Server,
  Cpu,
  Code,
  Terminal,
  GitBranch,
  GitCommit,
  GitPullRequest,
  Github as GithubIcon,
  Linkedin as LinkedinIcon,
  Twitter as TwitterIcon,
  Youtube as YoutubeIcon,
  Instagram as InstagramIcon,
  Facebook as FacebookIcon,
  Globe as GlobeIcon,
  MapPin as MapPinIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  MessageSquare as MessageSquareIcon,
  ThumbsUp,
  ThumbsDown,
  Share,
  MoreHorizontal as MoreHorizontalIcon,
  MoreVertical as MoreVerticalIcon,
  ExternalLink as ExternalLinkIcon,
  RefreshCw as RefreshCwIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Sliders,
  Menu,
  Home,
  LayoutDashboard,
  FolderTree,
  FileCode,
  FileJson,
  FileMarkdown,
  FileSpreadsheet as FileSpreadsheetIcon2,
  FileText as FileTextIcon,
  FileVideo,
  FileAudio,
  FileImage,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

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
  interval: 'monthly' | 'yearly' | 'one_time';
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

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// =============================================
// MAIN COMPONENT
// =============================================

function SubscriptionsContent() {
  const router = useRouter();
  const { addError, addSuccess } = useToast();
  const { user } = useAuth();
  const supabase = createClient();

  // State
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);

    try {
      // 1. Fetch subscription plans
      const { data: plansData, error: plansError } = await supabase
        .from('academy_subscription_plans')
        .select(`
          *,
          academy_product_prices (
            price,
            currency,
            interval,
            trial_days
          )
        `)
        .eq('is_active', true)
        .order('max_assessments_per_month', { ascending: true });

      if (plansError) throw plansError;

      // Transform plans with price data
      const formattedPlans = plansData?.map((plan: any) => {
        const price = plan.academy_product_prices?.[0] || {};
        return {
          ...plan,
          price: price.price || 0,
          currency: price.currency || 'USD',
          interval: price.interval || 'monthly',
          trial_days: price.trial_days || 0,
        };
      }) || [];

      setPlans(formattedPlans);

      // 2. Fetch user's subscription
      const { data: subscriptionData, error: subscriptionError } = await supabase
        .from('academy_subscriptions')
        .select(`
          *,
          academy_subscription_plans!subscription_plan_id (
            name
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      if (!subscriptionError && subscriptionData) {
        setUserSubscription({
          ...subscriptionData,
          plan_name: subscriptionData.academy_subscription_plans?.name || 'Premium Plan',
        });
      }

    } catch (error: any) {
      console.error('Error fetching subscriptions:', error);
      addError('Failed to load subscription data');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleSubscribe = async (plan: SubscriptionPlan) => {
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
      // Get the Lemon Squeezy variant ID from the product
      // You need to map the subscription plan to a Lemon Squeezy variant
      const response = await fetch('/api/academy/subscriptions/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId: selectedPlan.id,
          productId: selectedPlan.product_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create subscription checkout');
      }

      // Redirect to Lemon Squeezy checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('No checkout URL returned');
      }

    } catch (error: any) {
      console.error('Subscription error:', error);
      addError(error.message || 'Failed to start subscription');
      setShowConfirmDialog(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!userSubscription) return;

    try {
      // Call the cancellation API
      const response = await fetch('/api/academy/subscriptions/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: userSubscription.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to cancel subscription');
      }

      addSuccess('Subscription cancelled successfully');
      fetchData();

    } catch (error: any) {
      console.error('Error cancelling subscription:', error);
      addError(error.message || 'Failed to cancel subscription');
    }
  };

  // ============================================
  // RENDER HELPERS
  // ============================================

  const getStatusBadge = () => {
    if (!userSubscription) return null;

    const config = {
      active: { label: 'Active', icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
      cancelled: { label: 'Cancelled', icon: X, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
      expired: { label: 'Expired', icon: Clock, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
      past_due: { label: 'Past Due', icon: AlertCircle, color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
      paused: { label: 'Paused', icon: Pause, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    };

    const status = config[userSubscription.status as keyof typeof config] || config.active;
    return (
      <Badge className={status.color}>
        <status.icon className="h-3 w-3 mr-1" />
        {status.label}
      </Badge>
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return <SubscriptionsSkeleton />;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/3 right-10 w-[400px] h-[400px] bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-purple-500/5 blur-[80px] rounded-full" />
      </div>

      {/* Header */}
      <div className="border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-2 px-5 py-2 rounded-full text-sm font-medium">
              <Crown className="h-4 w-4" />
              Subscription Plans
            </Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-4">
              Choose Your{' '}
              <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-600 bg-clip-text text-transparent">
                Learning Path
              </span>
            </h1>
            <p className="text-muted-foreground text-base md:text-lg mt-4 max-w-2xl mx-auto">
              Get unlimited access to premium courses, assessments, and certifications
            </p>
          </div>
        </div>
      </div>

      {/* Current Subscription Status */}
      {userSubscription && (
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20 rounded-2xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Crown className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg">
                      {userSubscription.plan_name || 'Premium Subscription'}
                    </h3>
                    {getStatusBadge()}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {userSubscription.assessments_used_this_month} / {userSubscription.assessments_limit} assessments used this month
                  </p>
                  {userSubscription.expires_at && (
                    <p className="text-xs text-muted-foreground">
                      Renews: {formatDate(userSubscription.expires_at)}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/academy">
                  <Button variant="outline" className="rounded-xl">
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  onClick={handleCancelSubscription}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Plans Grid */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => {
            const isPopular = plan.max_assessments_per_month === 5 && plan.interval === 'monthly';
            const isCurrentPlan = userSubscription?.subscription_plan_id === plan.id;

            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                isPopular={isPopular}
                isCurrentPlan={isCurrentPlan}
                onSubscribe={() => handleSubscribe(plan)}
                index={index}
              />
            );
          })}
        </div>

        {/* Free Tier */}
        <div className="mt-8">
          <Card className="p-8 text-center bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl">
            <div className="flex flex-col items-center gap-3 max-w-2xl mx-auto">
              <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center text-2xl">
                🎯
              </div>
              <h3 className="text-xl font-bold">Start Free</h3>
              <p className="text-muted-foreground">
                Access free courses and practice assessments. No credit card required.
              </p>
              <Link href="/academy/courses">
                <Button variant="outline" className="rounded-xl gap-2">
                  Browse Free Courses
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl bg-card/95 backdrop-blur-2xl border-border/40 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              Confirm Subscription
            </DialogTitle>
            <DialogDescription>
              You're about to subscribe to a premium plan.
            </DialogDescription>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/20 rounded-xl border border-border/40">
                <p className="font-bold text-lg">{selectedPlan.name}</p>
                <div className="flex items-end gap-1 mt-1">
                  <span className="text-3xl font-bold">
                    {formatCurrency(selectedPlan.price, selectedPlan.currency)}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    / {selectedPlan.interval === 'monthly' ? 'month' : 'year'}
                  </span>
                </div>
                {selectedPlan.trial_days > 0 && (
                  <Badge className="mt-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    {selectedPlan.trial_days} day free trial
                  </Badge>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  {selectedPlan.description}
                </p>
              </div>

              <div className="space-y-1 text-sm">
                {selectedPlan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-xs text-muted-foreground flex items-start gap-2.5">
                <Shield className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
                <span className="leading-relaxed">
                  You'll be redirected to <strong>Lemon Squeezy</strong> to complete your subscription securely.
                  You can cancel anytime.
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSubscription}
              disabled={isProcessing}
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Subscribe Now
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// =============================================
// PLAN CARD COMPONENT
// =============================================

function PlanCard({ plan, isPopular, isCurrentPlan, onSubscribe, index }: any) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden bg-card/60 backdrop-blur-xl border-border/40 rounded-2xl transition-all duration-300",
        "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
        isPopular && "border-primary/30 shadow-lg shadow-primary/10",
        isCurrentPlan && "border-emerald-500/30 shadow-lg shadow-emerald-500/10"
      )}
    >
      {/* Popular Badge */}
      {isPopular && (
        <div className="absolute top-0 right-0">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl rounded-tr-xl">
            Most Popular
          </div>
        </div>
      )}

      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute top-0 left-0">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-bold px-4 py-1.5 rounded-br-xl rounded-tl-xl">
            Current Plan
          </div>
        </div>
      )}

      <div className="p-6 space-y-4">
        {/* Plan Name & Icon */}
        <div className="flex items-center gap-3">
          <div className={cn(
            "h-10 w-10 rounded-lg flex items-center justify-center",
            plan.max_assessments_per_month >= 10 ? "bg-purple-500/10" :
            plan.max_assessments_per_month >= 5 ? "bg-amber-500/10" :
            "bg-blue-500/10"
          )}>
            {plan.max_assessments_per_month >= 10 ? (
              <Diamond className="h-5 w-5 text-purple-500" />
            ) : plan.max_assessments_per_month >= 5 ? (
              <Gem className="h-5 w-5 text-amber-500" />
            ) : (
              <Star className="h-5 w-5 text-blue-500" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-lg">{plan.name}</h3>
            {plan.description && (
              <p className="text-xs text-muted-foreground">{plan.description}</p>
            )}
          </div>
        </div>

        {/* Price */}
        <div>
          <div className="flex items-end gap-1">
            <span className="text-4xl font-bold">
              {formatCurrency(plan.price, plan.currency)}
            </span>
            <span className="text-muted-foreground text-sm">
              / {plan.interval === 'monthly' ? 'month' : 'year'}
            </span>
          </div>
          {plan.trial_days > 0 && (
            <Badge className="mt-1 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              {plan.trial_days} day free trial
            </Badge>
          )}
        </div>

        <Separator className="border-border/30" />

        {/* Features */}
        <div className="space-y-2">
          {plan.features.map((feature: string, i: number) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{feature}</span>
            </div>
          ))}
        </div>

        {/* Action Button */}
        {isCurrentPlan ? (
          <Button
            variant="outline"
            className="w-full rounded-xl gap-2 border-emerald-500/30 text-emerald-500"
            disabled
          >
            <CheckCircle2 className="h-4 w-4" />
            Current Plan
          </Button>
        ) : (
          <Button
            onClick={onSubscribe}
            className={cn(
              "w-full rounded-xl gap-2 shadow-lg transition-all",
              isPopular
                ? "bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30 hover:shadow-amber-500/50"
                : "bg-gradient-to-r from-primary to-primary/80 shadow-primary/30 hover:shadow-primary/50"
            )}
          >
            <Crown className="h-4 w-4" />
            Subscribe Now
          </Button>
        )}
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
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center space-y-4">
          <Skeleton className="h-8 w-48 mx-auto rounded-xl" />
          <Skeleton className="h-4 w-96 mx-auto rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-[400px] rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function SubscriptionsPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error('Subscriptions page error:', error);
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <SubscriptionsContent />
    </ErrorBoundary>
  );
}