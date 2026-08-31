// app/(admin)/admin/subscriptions/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
CreditCard,
ChevronDown,
  Crown,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  RefreshCw,
  MoreVertical,
  Users,
  DollarSign,
  Calendar,
  AlertCircle,
  X,
  Shield,
  Gem,
  Diamond,
  Star,
  TrendingUp,
  Save,
  AlertTriangle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT
// ============================================

const supabase = createClient();

// ============================================
// TYPES
// ============================================

type IntervalType = 'monthly' | 'yearly' | 'one_time';

interface SubscriptionPlan {
  id: string;
  product_id: string;
  name: string;
  description: string | null;
  features: string[];
  max_assessments_per_month: number;
  max_courses_per_month: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  price: number;
  currency: string;
  interval: IntervalType;
  trial_days: number;
  subscriber_count: number;
}

interface Subscription {
  id: string;
  user_id: string;
  subscription_plan_id: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'paused';
  started_at: string;
  expires_at: string | null;
  assessments_used_this_month: number;
  assessments_limit: number;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_email: string;
  plan_name: string;
  plan_max_assessments: number;
}

interface PlanStats {
  total_plans: number;
  active_plans: number;
  total_subscribers: number;
  active_subscribers: number;
  monthly_revenue: number;
  churn_rate: number;
  total_assessments_used: number;
  total_assessments_available: number;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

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

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getStatusBadge = (status: string) => {
  const config: Record<
    string,
    { label: string; icon: any; color: string }
  > = {
    active: {
      label: 'Active',
      icon: CheckCircle2,
      color:
        'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    },
    cancelled: {
      label: 'Cancelled',
      icon: X,
      color:
        'bg-amber-500/10 text-amber-500 border-amber-500/20',
    },
    expired: {
      label: 'Expired',
      icon: Clock,
      color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    },
    past_due: {
      label: 'Past Due',
      icon: AlertCircle,
      color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    },
    paused: {
      label: 'Paused',
      icon: Clock,
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    },
  };

  const statusConfig = config[status] || config.active;
  const IconComponent = statusConfig.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex items-center whitespace-nowrap',
        statusConfig.color
      )}
    >
      <IconComponent className="mr-1 h-3 w-3" />
      {statusConfig.label}
    </Badge>
  );
};

const getPlanIcon = (maxAssessments: number) => {
  if (maxAssessments >= 20) {
    return <Diamond className="h-5 w-5 text-purple-500" />;
  }

  if (maxAssessments >= 10) {
    return <Gem className="h-5 w-5 text-amber-500" />;
  }

  return <Star className="h-5 w-5 text-blue-500" />;
};


// ============================================
// PLAN FORM COMPONENT (Reusable)
// ============================================

interface PlanFormProps {
  formData: {
    name: string;
    description: string;
    features: string[];
    max_assessments_per_month: number;
    max_courses_per_month: number;
    price: number;
    currency: string;
    interval: IntervalType;
    trial_days: number;
    is_active: boolean;
  };
  setFormData: (data: any) => void;
  featureInput: string;
  setFeatureInput: (value: string) => void;
  onFeatureAdd: () => void;
  onFeatureRemove: (index: number) => void;
}

function PlanForm({
  formData,
  setFormData,
  featureInput,
  setFeatureInput,
  onFeatureAdd,
  onFeatureRemove,
}: PlanFormProps) {
  return (
    <div className="space-y-6 py-2">

      {/* ============================================
          BASIC INFORMATION
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Basic Information</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Give your subscription plan a clear name and description.
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-border/50 bg-muted/10 p-4">
          {/* Plan Name */}
          <div className="space-y-2">
            <label
              htmlFor="subscription-plan-name"
              className="text-sm font-medium"
            >
              Plan Name
              <span className="text-rose-500 ml-1">*</span>
            </label>

            <Input
              id="subscription-plan-name"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              placeholder="e.g. Premium Monthly"
              className="h-11 rounded-xl bg-background"
            />

            <p className="text-[11px] text-muted-foreground">
              Use a short, recognizable name users will understand.
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label
              htmlFor="subscription-plan-description"
              className="text-sm font-medium"
            >
              Description
            </label>

            <Textarea
              id="subscription-plan-description"
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              placeholder="Briefly describe what this plan offers..."
              className="min-h-[90px] rounded-xl resize-none bg-background"
              rows={3}
            />

            <p className="text-[11px] text-muted-foreground">
              Optional. Keep it short and focused on the main value of the plan.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================
          PLAN LIMITS
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Plan Limits</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Define how much access subscribers receive each month.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Assessments */}
          <div className="space-y-2 rounded-2xl border border-border/50 bg-muted/10 p-4">
            <label
              htmlFor="max-assessments"
              className="text-sm font-medium"
            >
              Assessments / Month
              <span className="text-rose-500 ml-1">*</span>
            </label>

            <Input
              id="max-assessments"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={formData.max_assessments_per_month}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  max_assessments_per_month:
                    parseInt(e.target.value) || 0,
                })
              }
              placeholder="10"
              className="h-11 rounded-xl bg-background"
            />

            <p className="text-[11px] text-muted-foreground">
              Maximum assessments a subscriber can use monthly.
            </p>
          </div>

          {/* Courses */}
          <div className="space-y-2 rounded-2xl border border-border/50 bg-muted/10 p-4">
            <label
              htmlFor="max-courses"
              className="text-sm font-medium"
            >
              Courses / Month
            </label>

            <Input
              id="max-courses"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={formData.max_courses_per_month}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  max_courses_per_month:
                    parseInt(e.target.value) || 0,
                })
              }
              placeholder="999"
              className="h-11 rounded-xl bg-background"
            />

            <p className="text-[11px] text-muted-foreground">
              Maximum courses available within the monthly period.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================
          PRICING
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Pricing & Billing</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Configure the amount, currency, and billing cycle.
          </p>
        </div>

        <div className="rounded-2xl border border-border/50 bg-muted/10 p-4 space-y-4">

          {/* Price */}
          <div className="space-y-2">
            <label
              htmlFor="subscription-price"
              className="text-sm font-medium"
            >
              Price
              <span className="text-rose-500 ml-1">*</span>
            </label>

            <div className="relative">
              <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="subscription-price"
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="29"
                className="h-11 rounded-xl bg-background pl-9"
              />
            </div>
          </div>

          {/* Currency + Interval */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Currency */}
            <div className="space-y-2">
              <label
                htmlFor="subscription-currency"
                className="text-sm font-medium"
              >
                Currency
              </label>

              <div className="relative">
                <select
                  id="subscription-currency"
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      currency: e.target.value,
                    })
                  }
                  className={cn(
                    "h-11 w-full appearance-none rounded-xl border",
                    "border-border/60 bg-background px-3 pr-10",
                    "text-sm outline-none transition",
                    "focus:border-primary focus:ring-2 focus:ring-primary/20",
                    "cursor-pointer"
                  )}
                >
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="NGN">NGN — Nigerian Naira</option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>

            {/* Interval */}
            <div className="space-y-2">
              <label
                htmlFor="subscription-interval"
                className="text-sm font-medium"
              >
                Billing Interval
              </label>

              <div className="relative">
                <select
                  id="subscription-interval"
                  value={formData.interval}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      interval: e.target.value as IntervalType,
                    })
                  }
                  className={cn(
                    "h-11 w-full appearance-none rounded-xl border",
                    "border-border/60 bg-background px-3 pr-10",
                    "text-sm outline-none transition",
                    "focus:border-primary focus:ring-2 focus:ring-primary/20",
                    "cursor-pointer"
                  )}
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="one_time">One-Time</option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Pricing Preview */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/10 bg-primary/5 px-3 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium">
                  Billing Preview
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Customer will be charged based on this interval.
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold">
                {formData.currency} {formData.price || 0}
              </p>
              <p className="text-[10px] text-muted-foreground capitalize">
                {formData.interval.replace('_', '-')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          TRIAL
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Free Trial</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Give new subscribers temporary access before billing begins.
          </p>
        </div>

        <div className="rounded-2xl border border-border/50 bg-muted/10 p-4">
          <div className="space-y-2">
            <label
              htmlFor="trial-days"
              className="text-sm font-medium"
            >
              Trial Period
            </label>

            <div className="relative">
              <Input
                id="trial-days"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={formData.trial_days}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    trial_days: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="7"
                className="h-11 rounded-xl bg-background pr-16"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                days
              </span>
            </div>

            <p className="text-[11px] text-muted-foreground">
              Set to <strong>0</strong> to disable the free trial.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================
          FEATURES
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Plan Features</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Add the benefits and capabilities included with this plan.
          </p>
        </div>

        <div className="rounded-2xl border border-border/50 bg-muted/10 p-4 space-y-4">

          {/* Feature Input */}
          <div className="space-y-2">
            <label
              htmlFor="subscription-feature"
              className="text-sm font-medium"
            >
              Add Feature
            </label>

            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="subscription-feature"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onFeatureAdd();
                  }
                }}
                placeholder="e.g. Unlimited course access"
                className="h-11 flex-1 rounded-xl bg-background"
              />

              <Button
                type="button"
                variant="outline"
                onClick={onFeatureAdd}
                disabled={!featureInput.trim()}
                className="h-11 rounded-xl gap-2 sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </Button>
            </div>
          </div>

          {/* Feature List */}
          {formData.features.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Included Features ({formData.features.length})
              </p>

              <div className="space-y-2">
                {formData.features.map(
                  (feature: string, index: number) => (
                    <div
                      key={`${feature}-${index}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        </div>

                        <span className="text-sm break-words">
                          {feature}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onFeatureRemove(index)}
                        aria-label={`Remove ${feature}`}
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center",
                          "rounded-lg text-muted-foreground",
                          "transition-colors",
                          "hover:bg-rose-500/10 hover:text-rose-500",
                          "focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                        )}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border/60 bg-background/50 px-4 py-6 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-muted-foreground/50" />

              <p className="mt-2 text-sm font-medium">
                No features added yet
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Add the benefits users will receive with this plan.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          PLAN STATUS
      ============================================ */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Plan Status</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Control whether this plan is currently available for signup.
          </p>
        </div>

        <div
          className={cn(
            "flex flex-col sm:flex-row sm:items-center",
            "justify-between gap-4 rounded-2xl border p-4",
            formData.is_active
              ? "border-emerald-500/20 bg-emerald-500/5"
              : "border-border/50 bg-muted/10"
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                formData.is_active
                  ? "bg-emerald-500/10"
                  : "bg-muted"
              )}
            >
              {formData.is_active ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <XCircle className="h-5 w-5 text-muted-foreground" />
              )}
            </div>

            <div>
              <p className="text-sm font-semibold">
                {formData.is_active
                  ? 'Plan is active'
                  : 'Plan is inactive'}
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                {formData.is_active
                  ? 'Users can currently subscribe to this plan.'
                  : 'This plan will not be available for new subscriptions.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.is_active}
            aria-label="Toggle plan status"
            onClick={() =>
              setFormData({
                ...formData,
                is_active: !formData.is_active,
              })
            }
            className={cn(
              "relative h-7 w-12 shrink-0 rounded-full",
              "transition-colors duration-200",
              "focus:outline-none focus:ring-2 focus:ring-primary/30",
              formData.is_active
                ? "bg-emerald-500"
                : "bg-muted-foreground/30"
            )}
          >
            <span
              className={cn(
                "absolute top-1 h-5 w-5 rounded-full",
                "bg-white shadow-md",
                "transition-transform duration-200",
                formData.is_active
                  ? "left-6"
                  : "left-1"
              )}
            />
          </button>
        </div>
      </section>

      {/* ============================================
          MOBILE FORM SUMMARY
      ============================================ */}
      <div className="rounded-2xl border border-primary/10 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Crown className="h-4 w-4 text-primary" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {formData.name || 'New Subscription Plan'}
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary" className="rounded-lg">
                {formData.currency} {formData.price || 0}
              </Badge>

              <Badge variant="secondary" className="rounded-lg capitalize">
                {formData.interval.replace('_', '-')}
              </Badge>

              <Badge variant="secondary" className="rounded-lg">
                {formData.max_assessments_per_month} assessments
              </Badge>

              {formData.trial_days > 0 && (
                <Badge variant="secondary" className="rounded-lg">
                  {formData.trial_days}-day trial
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// ============================================
// MAIN COMPONENT
// ============================================

function AdminSubscriptionsContent() {
  const router = useRouter();
  const {
    user,
    loading: authLoading,
    isAdmin,
  } = useAuth();

  const { addError, addSuccess } =
    useToast();

  // ============================================
  // STATE
  // ============================================

  const [plans, setPlans] =
    useState<SubscriptionPlan[]>([]);

  const [subscriptions, setSubscriptions] =
    useState<Subscription[]>([]);

  const [stats, setStats] =
    useState<PlanStats | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [searchQuery, setSearchQuery] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [activeTab, setActiveTab] =
    useState('plans');

  const [selectedPlan, setSelectedPlan] =
    useState<SubscriptionPlan | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] =
    useState(false);

  const [isCreateDialogOpen, setIsCreateDialogOpen] =
    useState(false);

  const [isEditDialogOpen, setIsEditDialogOpen] =
    useState(false);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [isViewDialogOpen, setIsViewDialogOpen] =
    useState(false);

  const [
    selectedSubscription,
    setSelectedSubscription,
  ] = useState<Subscription | null>(null);

  // ============================================
  // FORM
  // ============================================

  const [formData, setFormData] =
    useState({
      name: '',
      description: '',
      features: [] as string[],
      max_assessments_per_month: 10,
      max_courses_per_month: 999,
      price: 29,
      currency: 'USD',
      interval:
        'monthly' as IntervalType,
      trial_days: 7,
      is_active: true,
    });

  const [featureInput, setFeatureInput] =
    useState('');

  // ============================================
  // ADMIN ACCESS
  // ============================================

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError(
        'Access denied. Admin privileges required.'
      );
    }
  }, [
    authLoading,
    isAdmin,
    router,
    addError,
  ]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchData = useCallback(async () => {
    if (!isAdmin) return;

    setIsLoading(true);

    try {
      // ----------------------------------------
      // PLANS
      // ----------------------------------------

      const {
        data: plansData,
        error: plansError,
      } = await supabase
        .from('academy_subscription_plans')
        .select('*')
        .order(
          'max_assessments_per_month',
          { ascending: true }
        );

      if (plansError) {
        throw plansError;
      }

      const plansWithData =
        await Promise.all(
          (plansData || []).map(
            async (plan: any) => {
              const {
                data: priceData,
              } = await supabase
                .from(
                  'academy_product_prices'
                )
                .select(
                  'price, currency, interval, trial_days'
                )
                .eq(
                  'product_id',
                  plan.product_id
                )
                .eq('is_active', true)
                .maybeSingle();

              const {
                count: subscriberCount,
              } = await supabase
                .from(
                  'academy_subscriptions'
                )
                .select('id', {
                  count: 'exact',
                  head: true,
                })
                .eq(
                  'subscription_plan_id',
                  plan.id
                )
                .eq('status', 'active');

              return {
                ...plan,
                price:
                  priceData?.price || 29,
                currency:
                  priceData?.currency ||
                  'USD',
                interval:
                  (priceData?.interval ||
                    'monthly') as IntervalType,
                trial_days:
                  priceData?.trial_days || 0,
                features:
                  plan.features || [
                    'Unlimited course access',
                    'Premium support',
                  ],
                subscriber_count:
                  subscriberCount || 0,
              };
            }
          )
        );

      setPlans(plansWithData);

      // ----------------------------------------
      // SUBSCRIPTIONS
      // ----------------------------------------

      let subscriptionsQuery =
        supabase
          .from('academy_subscriptions')
          .select(`
            id,
            user_id,
            subscription_plan_id,
            status,
            started_at,
            expires_at,
            assessments_used_this_month,
            assessments_limit,
            created_at,
            updated_at,
            profiles:user_id (
              id,
              full_name,
              email
            ),
            academy_subscription_plans:subscription_plan_id (
              id,
              name,
              max_assessments_per_month
            )
          `)
          .order('created_at', {
            ascending: false,
          });

      if (statusFilter !== 'all') {
        subscriptionsQuery =
          subscriptionsQuery.eq(
            'status',
            statusFilter
          );
      }

      const {
        data: subscriptionsData,
        error: subscriptionsError,
      } =
        await subscriptionsQuery;

      if (subscriptionsError) {
        throw subscriptionsError;
      }

      const transformedSubscriptions: Subscription[] =
        (subscriptionsData || []).map(
          (sub: any) => ({
            id: sub.id,
            user_id: sub.user_id,
            subscription_plan_id:
              sub.subscription_plan_id,
            status: sub.status,
            started_at: sub.started_at,
            expires_at: sub.expires_at,
            assessments_used_this_month:
              sub.assessments_used_this_month ||
              0,
            assessments_limit:
              sub.assessments_limit || 10,
            created_at: sub.created_at,
            updated_at: sub.updated_at,
            user_name:
              sub.profiles?.full_name ||
              'Unknown User',
            user_email:
              sub.profiles?.email ||
              'No email',
            plan_name:
              sub.academy_subscription_plans
                ?.name ||
              'Unknown Plan',
            plan_max_assessments:
              sub.academy_subscription_plans
                ?.max_assessments_per_month ||
              10,
          })
        );

      setSubscriptions(
        transformedSubscriptions
      );

      // ----------------------------------------
      // STATS
      // ----------------------------------------

      const totalPlans =
        plansWithData.length;

      const activePlans =
        plansWithData.filter(
          (p) => p.is_active
        ).length;

      const totalSubscribers =
        transformedSubscriptions.length;

      const activeSubscribers =
        transformedSubscriptions.filter(
          (s) => s.status === 'active'
        ).length;

      const churnRate =
        totalSubscribers > 0
          ? ((totalSubscribers -
              activeSubscribers) /
              totalSubscribers) *
            100
          : 0;

      const totalAssessmentsUsed =
        transformedSubscriptions.reduce(
          (sum, s) =>
            sum +
            (s.assessments_used_this_month ||
              0),
          0
        );

      const totalAssessmentsAvailable =
        transformedSubscriptions.reduce(
          (sum, s) =>
            sum +
            (s.assessments_limit || 0),
          0
        );

      const monthlyRevenue =
        activeSubscribers * 29;

      setStats({
        total_plans: totalPlans,
        active_plans: activePlans,
        total_subscribers:
          totalSubscribers,
        active_subscribers:
          activeSubscribers,
        monthly_revenue:
          monthlyRevenue,
        churn_rate: churnRate,
        total_assessments_used:
          totalAssessmentsUsed,
        total_assessments_available:
          totalAssessmentsAvailable,
      });
    } catch (error: any) {
      console.error(
        'Error fetching subscription data:',
        error
      );

      addError(
        'Failed to load subscription data'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    isAdmin,
    statusFilter,
    addError,
  ]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (
        isMounted &&
        isAdmin
      ) {
        await fetchData();
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [isAdmin, fetchData]);

  // ============================================
  // CRUD
  // ============================================

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      features: [],
      max_assessments_per_month: 10,
      max_courses_per_month: 999,
      price: 29,
      currency: 'USD',
      interval: 'monthly',
      trial_days: 7,
      is_active: true,
    });

    setFeatureInput('');
  };

  const handleCreatePlan = async () => {
    if (!formData.name.trim()) {
      addError('Plan name is required');
      return;
    }

    setIsProcessing(true);

    try {
      const {
        data: product,
        error: productError,
      } = await supabase
        .from('academy_products')
        .insert({
          name: formData.name,
          slug: formData.name
            .toLowerCase()
            .replace(/\s+/g, '-'),
          description:
            formData.description ||
            null,
          product_type: 'subscription',
          resource_type:
            'subscription_plan',
          is_active: true,
        })
        .select()
        .single();

      if (productError) {
        throw productError;
      }

      const {
        data: plan,
        error: planError,
      } = await supabase
        .from('academy_subscription_plans')
        .insert({
          product_id: product.id,
          name: formData.name,
          description:
            formData.description ||
            null,
          features: formData.features,
          max_assessments_per_month:
            formData.max_assessments_per_month,
          max_courses_per_month:
            formData.max_courses_per_month,
          is_active:
            formData.is_active,
        })
        .select()
        .single();

      if (planError) {
        throw planError;
      }

      const {
        error: priceError,
      } = await supabase
        .from('academy_product_prices')
        .insert({
          product_id: product.id,
          price: formData.price,
          currency: formData.currency,
          interval: formData.interval,
          trial_days:
            formData.trial_days,
          is_active: true,
        });

      if (priceError) {
        throw priceError;
      }

      addSuccess(
        '✅ Subscription plan created successfully!'
      );

      setIsCreateDialogOpen(false);
      resetForm();

      await fetchData();
    } catch (error: any) {
      console.error(
        'Error creating plan:',
        error
      );

      addError(
        error.message ||
          'Failed to create plan'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdatePlan = async () => {
    if (!selectedPlan) return;

    setIsProcessing(true);

    try {
      const { error } = await supabase
        .from('academy_subscription_plans')
        .update({
          name: formData.name,
          description:
            formData.description ||
            null,
          features: formData.features,
          max_assessments_per_month:
            formData.max_assessments_per_month,
          max_courses_per_month:
            formData.max_courses_per_month,
          is_active:
            formData.is_active,
          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'id',
          selectedPlan.id
        );

      if (error) {
        throw error;
      }

      const {
        error: priceError,
      } = await supabase
        .from('academy_product_prices')
        .update({
          price: formData.price,
          currency: formData.currency,
          interval: formData.interval,
          trial_days:
            formData.trial_days,
          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'product_id',
          selectedPlan.product_id
        );

      if (priceError) {
        console.warn(
          'Could not update price:',
          priceError
        );
      }

      addSuccess(
        '✅ Plan updated successfully!'
      );

      setIsEditDialogOpen(false);
      setSelectedPlan(null);
      resetForm();

      await fetchData();
    } catch (error: any) {
      console.error(
        'Error updating plan:',
        error
      );

      addError(
        error.message ||
          'Failed to update plan'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!selectedPlan) return;

    setIsProcessing(true);

    try {
      const {
        count,
        error: countError,
      } = await supabase
        .from('academy_subscriptions')
        .select('id', {
          count: 'exact',
          head: true,
        })
        .eq(
          'subscription_plan_id',
          selectedPlan.id
        )
        .eq('status', 'active');

      if (countError) {
        throw countError;
      }

      if (count && count > 0) {
        addError(
          `Cannot delete plan with ${count} active subscribers`
        );

        setIsDeleteDialogOpen(false);
        setSelectedPlan(null);
        setIsProcessing(false);

        return;
      }

      const { error } = await supabase
        .from(
          'academy_subscription_plans'
        )
        .update({
          is_active: false,
          updated_at:
            new Date().toISOString(),
        })
        .eq(
          'id',
          selectedPlan.id
        );

      if (error) {
        throw error;
      }

      addSuccess(
        '✅ Plan deactivated successfully'
      );

      setIsDeleteDialogOpen(false);
      setSelectedPlan(null);

      await fetchData();
    } catch (error: any) {
      console.error(
        'Error deactivating plan:',
        error
      );

      addError(
        error.message ||
          'Failed to deactivate plan'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelSubscription =
    async (
      subscriptionId: string
    ) => {
      if (
        !confirm(
          'Are you sure you want to cancel this subscription?'
        )
      ) {
        return;
      }

      try {
        const { error } =
          await supabase
            .from(
              'academy_subscriptions'
            )
            .update({
              status: 'cancelled',
              updated_at:
                new Date().toISOString(),
            })
            .eq(
              'id',
              subscriptionId
            );

        if (error) {
          throw error;
        }

        addSuccess(
          '✅ Subscription cancelled successfully'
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

  const handleEditClick = (
    plan: SubscriptionPlan
  ) => {
    setSelectedPlan(plan);

    setFormData({
      name: plan.name,
      description:
        plan.description || '',
      features:
        plan.features || [],
      max_assessments_per_month:
        plan.max_assessments_per_month,
      max_courses_per_month:
        plan.max_courses_per_month,
      price: plan.price || 29,
      currency:
        plan.currency || 'USD',
      interval:
        plan.interval || 'monthly',
      trial_days:
        plan.trial_days || 0,
      is_active:
        plan.is_active,
    });

    setFeatureInput('');
    setIsEditDialogOpen(true);
  };

  const handleCreateClick = () => {
    resetForm();
    setIsCreateDialogOpen(true);
  };

  const handleFeatureAdd = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [
          ...formData.features,
          featureInput.trim(),
        ],
      });

      setFeatureInput('');
    }
  };

  const handleFeatureRemove = (
    index: number
  ) => {
    setFormData({
      ...formData,
      features:
        formData.features.filter(
          (_, i) => i !== index
        ),
    });
  };

  const handleViewSubscription = (
    subscription: Subscription
  ) => {
    setSelectedSubscription(
      subscription
    );

    setIsViewDialogOpen(true);
  };

  // ============================================
  // FILTERED SUBSCRIPTIONS
  // ============================================

  const filteredSubscriptions =
    subscriptions.filter((sub) => {
      if (!searchQuery) return true;

      const search =
        searchQuery.toLowerCase();

      return (
        sub.user_name
          .toLowerCase()
          .includes(search) ||
        sub.user_email
          .toLowerCase()
          .includes(search) ||
        sub.plan_name
          .toLowerCase()
          .includes(search)
      );
    });

  // ============================================
  // LOADING
  // ============================================

  if (isLoading || authLoading) {
    return (
      <AdminSubscriptionsSkeleton />
    );
  }

  // ============================================
  // ACCESS DENIED
  // ============================================

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
          <Shield className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />

          <h2 className="text-2xl font-bold">
            Access Denied
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            You don't have permission to view
            this page.
          </p>

          <Button
            onClick={() =>
              router.push('/admin')
            }
            className="mt-5 w-full rounded-xl sm:w-auto"
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // ============================================
  // MAIN UI
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
        <div className="space-y-5 sm:space-y-6">

          {/* ====================================== */}
          {/* HEADER */}
          {/* ====================================== */}

          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Crown className="h-5 w-5 text-primary" />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
                    Subscription Management
                  </h1>

                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    Manage subscription plans
                    and subscribers
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={handleCreateClick}
              className="h-11 w-full gap-2 rounded-xl sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Create Plan
            </Button>
          </header>

          {/* ====================================== */}
          {/* STATS */}
          {/* ====================================== */}

          {stats && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {/* Plans */}
              <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                      Total Plans
                    </p>

                    <p className="mt-1 text-xl font-bold sm:text-2xl">
                      {stats.total_plans}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 sm:h-10 sm:w-10">
                    <Crown className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">
                  {stats.active_plans} active
                </p>
              </Card>

              {/* Subscribers */}
              <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                      Subscribers
                    </p>

                    <p className="mt-1 text-xl font-bold sm:text-2xl">
                      {stats.total_subscribers}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 sm:h-10 sm:w-10">
                    <Users className="h-4 w-4 text-emerald-500 sm:h-5 sm:w-5" />
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">
                  {stats.active_subscribers} active
                </p>
              </Card>

              {/* MRR */}
              <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                      MRR
                    </p>

                    <p className="mt-1 truncate text-xl font-bold sm:text-2xl">
                      {formatCurrency(
                        stats.monthly_revenue
                      )}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 sm:h-10 sm:w-10">
                    <DollarSign className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">
                  Monthly recurring revenue
                </p>
              </Card>

              {/* Usage */}
              <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                      Assessment Usage
                    </p>

                    <p className="mt-1 text-xl font-bold sm:text-2xl">
                      {stats.total_assessments_available >
                      0
                        ? `${Math.min(
                            100,
                            Math.round(
                              (stats.total_assessments_used /
                                stats.total_assessments_available) *
                                100
                            )
                          )}%`
                        : '0%'}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 sm:h-10 sm:w-10">
                    <TrendingUp className="h-4 w-4 text-blue-500 sm:h-5 sm:w-5" />
                  </div>
                </div>

                <p className="mt-2 truncate text-[11px] text-muted-foreground sm:text-xs">
                  {stats.total_assessments_used} of{' '}
                  {stats.total_assessments_available}
                </p>
              </Card>
            </div>
          )}

          {/* ====================================== */}
          {/* TABS */}
          {/* ====================================== */}

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-2xl bg-muted/20 p-1">
              <TabsTrigger
                value="plans"
                className="gap-2 rounded-xl text-xs sm:text-sm"
              >
                <Crown className="h-4 w-4" />
                Plans
              </TabsTrigger>

              <TabsTrigger
                value="subscribers"
                className="gap-2 rounded-xl text-xs sm:text-sm"
              >
                <Users className="h-4 w-4" />
                Subscribers
              </TabsTrigger>
            </TabsList>

            {/* ==================================== */}
            {/* PLANS */}
            {/* ==================================== */}

            <TabsContent
              value="plans"
              className="mt-5 sm:mt-6"
            >
              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-3 sm:hidden">
                {plans.length > 0 ? (
                  plans.map((plan) => (
                    <Card
                      key={plan.id}
                      className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted/30">
                            {getPlanIcon(
                              plan.max_assessments_per_month
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-bold">
                              {plan.name}
                            </p>

                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              {plan.description ||
                                'No description'}
                            </p>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            asChild
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 shrink-0 rounded-xl"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            align="end"
                            className="rounded-xl"
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                handleEditClick(
                                  plan
                                )
                              }
                              className="cursor-pointer gap-2"
                            >
                              <Edit className="h-4 w-4" />
                              Edit Plan
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedPlan(
                                  plan
                                );
                                setIsDeleteDialogOpen(
                                  true
                                );
                              }}
                              className="cursor-pointer gap-2 text-rose-500 focus:text-rose-500"
                            >
                              <Trash2 className="h-4 w-4" />
                              Deactivate
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-muted/20 p-3">
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Assessments
                          </p>
                          <p className="mt-1 text-sm font-bold">
                            {plan.max_assessments_per_month}{' '}
                            / mo
                          </p>
                        </div>

                        <div className="rounded-xl bg-muted/20 p-3">
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Price
                          </p>
                          <p className="mt-1 text-sm font-bold">
                            {formatCurrency(
                              plan.price,
                              plan.currency
                            )}
                          </p>
                        </div>

                        <div className="rounded-xl bg-muted/20 p-3">
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Subscribers
                          </p>
                          <p className="mt-1 text-sm font-bold">
                            {plan.subscriber_count}
                          </p>
                        </div>

                        <div className="rounded-xl bg-muted/20 p-3">
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Interval
                          </p>
                          <p className="mt-1 text-sm font-bold capitalize">
                            {plan.interval.replace(
                              '_',
                              ' '
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-3">
                        <span className="text-xs text-muted-foreground">
                          Created{' '}
                          {formatDate(
                            plan.created_at
                          )}
                        </span>

                        {plan.is_active ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                          >
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-rose-500/20 bg-rose-500/10 text-rose-500"
                          >
                            <XCircle className="mr-1 h-3 w-3" />
                            Inactive
                          </Badge>
                        )}
                      </div>
                    </Card>
                  ))
                ) : (
                  <EmptyPlans
                    onCreate={handleCreateClick}
                  />
                )}
              </div>

              {/* Desktop Table */}
              <Card className="hidden overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl sm:block">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          Plan
                        </TableHead>

                        <TableHead>
                          Assessments
                        </TableHead>

                        <TableHead>
                          Price
                        </TableHead>

                        <TableHead className="text-center">
                          Subscribers
                        </TableHead>

                        <TableHead className="text-center">
                          Status
                        </TableHead>

                        <TableHead>
                          Created
                        </TableHead>

                        <TableHead className="text-right">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {plans.length > 0 ? (
                        plans.map(
                          (plan) => (
                            <TableRow
                              key={plan.id}
                            >
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/30">
                                    {getPlanIcon(
                                      plan.max_assessments_per_month
                                    )}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="font-bold">
                                      {plan.name}
                                    </p>

                                    <p className="max-w-[280px] truncate text-xs text-muted-foreground">
                                      {plan.description ||
                                        'No description'}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>

                              <TableCell>
                                <span className="font-medium">
                                  {
                                    plan.max_assessments_per_month
                                  }{' '}
                                  / mo
                                </span>
                              </TableCell>

                              <TableCell>
                                <span className="font-bold">
                                  {formatCurrency(
                                    plan.price,
                                    plan.currency
                                  )}
                                </span>

                                <span className="ml-1 text-xs text-muted-foreground">
                                  /{' '}
                                  {
                                    plan.interval
                                  }
                                </span>
                              </TableCell>

                              <TableCell className="text-center">
                                <Badge
                                  variant="outline"
                                  className="font-medium"
                                >
                                  {
                                    plan.subscriber_count
                                  }
                                </Badge>
                              </TableCell>

                              <TableCell className="text-center">
                                {plan.is_active ? (
                                  <Badge
                                    variant="outline"
                                    className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                                  >
                                    <CheckCircle2 className="mr-1 h-3 w-3" />
                                    Active
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant="outline"
                                    className="border-rose-500/20 bg-rose-500/10 text-rose-500"
                                  >
                                    <XCircle className="mr-1 h-3 w-3" />
                                    Inactive
                                  </Badge>
                                )}
                              </TableCell>

                              <TableCell className="text-sm text-muted-foreground">
                                {formatDate(
                                  plan.created_at
                                )}
                              </TableCell>

                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger
                                    asChild
                                  >
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                    >
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>

                                  <DropdownMenuContent
                                    align="end"
                                    className="rounded-xl"
                                  >
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleEditClick(
                                          plan
                                        )
                                      }
                                      className="cursor-pointer gap-2"
                                    >
                                      <Edit className="h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                      onClick={() => {
                                        setSelectedPlan(
                                          plan
                                        );
                                        setIsDeleteDialogOpen(
                                          true
                                        );
                                      }}
                                      className="cursor-pointer gap-2 text-rose-500 focus:text-rose-500"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Deactivate
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          )
                        )
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-16 text-center"
                          >
                            <EmptyPlans
                              onCreate={
                                handleCreateClick
                              }
                            />
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </TabsContent>

            {/* ==================================== */}
            {/* SUBSCRIBERS */}
            {/* ==================================== */}

            <TabsContent
              value="subscribers"
              className="mt-5 sm:mt-6"
            >
              <div className="space-y-4">

                {/* Filters */}
                <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
                  <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative min-w-0 flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        placeholder="Search by name, email or plan..."
                        value={searchQuery}
                        onChange={(e) =>
                          setSearchQuery(
                            e.target.value
                          )
                        }
                        className="h-11 rounded-xl bg-background/50 pl-10"
                      />
                    </div>

                    <div className="grid grid-cols-[1fr_auto] gap-2 sm:flex">
                      <Select
                        value={statusFilter}
                        onValueChange={
                          setStatusFilter
                        }
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl bg-background/50 sm:w-[180px]">
                          <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>

                        <SelectContent className="rounded-xl">
                          <SelectItem value="all">
                            All Status
                          </SelectItem>

                          <SelectItem value="active">
                            Active
                          </SelectItem>

                          <SelectItem value="cancelled">
                            Cancelled
                          </SelectItem>

                          <SelectItem value="expired">
                            Expired
                          </SelectItem>

                          <SelectItem value="past_due">
                            Past Due
                          </SelectItem>

                          <SelectItem value="paused">
                            Paused
                          </SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsLoading(
                            true
                          );
                          fetchData();
                        }}
                        className="h-11 rounded-xl px-3"
                        aria-label="Refresh subscriptions"
                      >
                        <RefreshCw
                          className={cn(
                            'h-4 w-4',
                            isLoading &&
                              'animate-spin'
                          )}
                        />

                        <span className="ml-2 hidden sm:inline">
                          Refresh
                        </span>
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Mobile Subscribers */}
                <div className="grid grid-cols-1 gap-3 sm:hidden">
                  {filteredSubscriptions.length >
                  0 ? (
                    filteredSubscriptions.map(
                      (sub) => {
                        const usage =
                          sub.assessments_limit >
                          0
                            ? Math.min(
                                100,
                                Math.round(
                                  (sub.assessments_used_this_month /
                                    sub.assessments_limit) *
                                    100
                                )
                              )
                            : 0;

                        const isExpired =
                          sub.expires_at
                            ? new Date(
                                sub.expires_at
                              ) <
                              new Date()
                            : false;

                        return (
                          <Card
                            key={sub.id}
                            className="rounded-2xl border-border/40 bg-card/60 p-4 backdrop-blur-xl"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                  {sub.user_name
                                    .charAt(
                                      0
                                    )
                                    .toUpperCase()}
                                </div>

                                <div className="min-w-0">
                                  <p className="truncate font-semibold">
                                    {
                                      sub.user_name
                                    }
                                  </p>

                                  <p className="truncate text-xs text-muted-foreground">
                                    {
                                      sub.user_email
                                    }
                                  </p>
                                </div>
                              </div>

                              {getStatusBadge(
                                sub.status
                              )}
                            </div>

                            <div className="mt-4 rounded-xl border border-border/40 bg-muted/10 p-3">
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                    Plan
                                  </p>

                                  <p className="mt-1 truncate text-sm font-bold">
                                    {
                                      sub.plan_name
                                    }
                                  </p>
                                </div>

                                <Badge
                                  variant="outline"
                                  className="shrink-0"
                                >
                                  {
                                    sub.plan_max_assessments
                                  }{' '}
                                  / mo
                                </Badge>
                              </div>
                            </div>

                            <div className="mt-4">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-medium">
                                  Assessment usage
                                </span>

                                <span className="text-xs text-muted-foreground">
                                  {
                                    sub.assessments_used_this_month
                                  }{' '}
                                  /{' '}
                                  {
                                    sub.assessments_limit
                                  }
                                </span>
                              </div>

                              <Progress
                                value={
                                  usage
                                }
                                className="h-2"
                              />

                              <p className="mt-1 text-right text-[10px] text-muted-foreground">
                                {usage}% used
                              </p>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <div className="rounded-xl bg-muted/20 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                  Started
                                </p>

                                <p className="mt-1 text-xs font-semibold">
                                  {formatDate(
                                    sub.started_at
                                  )}
                                </p>
                              </div>

                              <div className="rounded-xl bg-muted/20 p-3">
                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                  Expires
                                </p>

                                <p
                                  className={cn(
                                    'mt-1 text-xs font-semibold',
                                    isExpired &&
                                      'text-rose-500'
                                  )}
                                >
                                  {sub.expires_at
                                    ? formatDate(
                                        sub.expires_at
                                      )
                                    : 'Never'}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex gap-2 border-t border-border/40 pt-3">
                              <Button
                                variant="outline"
                                className="h-10 flex-1 rounded-xl"
                                onClick={() =>
                                  handleViewSubscription(
                                    sub
                                  )
                                }
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View
                              </Button>

                              {sub.status ===
                                'active' && (
                                <Button
                                  variant="outline"
                                  className="h-10 rounded-xl border-rose-500/20 text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                                  onClick={() =>
                                    handleCancelSubscription(
                                      sub.id
                                    )
                                  }
                                  aria-label="Cancel subscription"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </Card>
                        );
                      }
                    )
                  ) : (
                    <EmptySubscribers
                      statusFilter={
                        statusFilter
                      }
                    />
                  )}
                </div>

                {/* Desktop Subscribers Table */}
                <Card className="hidden overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl sm:block">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>
                            User
                          </TableHead>

                          <TableHead>
                            Plan
                          </TableHead>

                          <TableHead>
                            Status
                          </TableHead>

                          <TableHead>
                            Assessments Used
                          </TableHead>

                          <TableHead>
                            Started
                          </TableHead>

                          <TableHead>
                            Expires
                          </TableHead>

                          <TableHead className="text-right">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {filteredSubscriptions.length >
                        0 ? (
                          filteredSubscriptions.map(
                            (sub) => {
                              const usage =
                                sub.assessments_limit >
                                0
                                  ? Math.min(
                                      100,
                                      Math.round(
                                        (sub.assessments_used_this_month /
                                          sub.assessments_limit) *
                                          100
                                      )
                                    )
                                  : 0;

                              return (
                                <TableRow
                                  key={
                                    sub.id
                                  }
                                >
                                  <TableCell>
                                    <div className="min-w-0">
                                      <p className="font-medium">
                                        {
                                          sub.user_name
                                        }
                                      </p>

                                      <p className="max-w-[220px] truncate text-xs text-muted-foreground">
                                        {
                                          sub.user_email
                                        }
                                      </p>
                                    </div>
                                  </TableCell>

                                  <TableCell>
                                    <span className="font-medium">
                                      {
                                        sub.plan_name
                                      }
                                    </span>
                                  </TableCell>

                                  <TableCell>
                                    {getStatusBadge(
                                      sub.status
                                    )}
                                  </TableCell>

                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <span className="whitespace-nowrap text-sm font-medium">
                                        {
                                          sub.assessments_used_this_month
                                        }{' '}
                                        /{' '}
                                        {
                                          sub.assessments_limit
                                        }
                                      </span>

                                      <Progress
                                        value={
                                          usage
                                        }
                                        className="h-1.5 w-16"
                                      />
                                    </div>
                                  </TableCell>

                                  <TableCell className="text-sm text-muted-foreground">
                                    {formatDate(
                                      sub.started_at
                                    )}
                                  </TableCell>

                                  <TableCell className="text-sm">
                                    {sub.expires_at ? (
                                      <span
                                        className={
                                          new Date(
                                            sub.expires_at
                                          ) <
                                          new Date()
                                            ? 'text-rose-500'
                                            : ''
                                        }
                                      >
                                        {formatDate(
                                          sub.expires_at
                                        )}
                                      </span>
                                    ) : (
                                      'Never'
                                    )}
                                  </TableCell>

                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() =>
                                          handleViewSubscription(
                                            sub
                                          )
                                        }
                                        aria-label="View subscription"
                                      >
                                        <Eye className="h-4 w-4" />
                                      </Button>

                                      {sub.status ===
                                        'active' && (
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                                          onClick={() =>
                                            handleCancelSubscription(
                                              sub.id
                                            )
                                          }
                                          aria-label="Cancel subscription"
                                        >
                                          <X className="h-4 w-4" />
                                        </Button>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            }
                          )
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={7}
                              className="py-16 text-center"
                            >
                              <EmptySubscribers
                                statusFilter={
                                  statusFilter
                                }
                              />
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* ====================================== */}
          {/* VIEW SUBSCRIPTION */}
          {/* ====================================== */}

          <Dialog
            open={isViewDialogOpen}
            onOpenChange={
              setIsViewDialogOpen
            }
          >
            <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:w-full">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="rounded-xl border border-primary/20 bg-primary/10 p-2">
                    <Users className="h-5 w-5 text-primary" />
                  </div>

                  <span>
                    Subscription Details
                  </span>
                </DialogTitle>

                <DialogDescription>
                  Detailed information about
                  this subscription
                </DialogDescription>
              </DialogHeader>

              {selectedSubscription && (
                <div className="space-y-4 py-3">
                  <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border/40 bg-muted/20 p-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        User
                      </p>

                      <p className="mt-1 truncate font-medium">
                        {
                          selectedSubscription.user_name
                        }
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {
                          selectedSubscription.user_email
                        }
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Plan
                      </p>

                      <p className="mt-1 font-medium">
                        {
                          selectedSubscription.plan_name
                        }
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Status
                      </p>

                      <div className="mt-1">
                        {getStatusBadge(
                          selectedSubscription.status
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Assessments
                      </p>

                      <p className="mt-1 font-medium">
                        {
                          selectedSubscription.assessments_used_this_month
                        }{' '}
                        /{' '}
                        {
                          selectedSubscription.assessments_limit
                        }
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Started
                      </p>

                      <p className="mt-1 font-medium">
                        {formatDate(
                          selectedSubscription.started_at
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Expires
                      </p>

                      <p className="mt-1 font-medium">
                        {selectedSubscription.expires_at
                          ? formatDate(
                              selectedSubscription.expires_at
                            )
                          : 'Never'}
                      </p>
                    </div>
                  </div>

                  {selectedSubscription.status ===
                    'active' && (
                    <Button
                      variant="destructive"
                      className="h-11 w-full rounded-xl"
                      onClick={() => {
                        setIsViewDialogOpen(
                          false
                        );

                        handleCancelSubscription(
                          selectedSubscription.id
                        );
                      }}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Cancel Subscription
                    </Button>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* ====================================== */}
          {/* CREATE */}
          {/* ====================================== */}

          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={
              setIsCreateDialogOpen
            }
          >
            <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:w-full">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="rounded-xl border border-primary/20 bg-primary/10 p-2">
                    <Plus className="h-5 w-5 text-primary" />
                  </div>

                  <span>
                    Create Subscription Plan
                  </span>
                </DialogTitle>

                <DialogDescription>
                  Create a new subscription plan
                  for your users.
                </DialogDescription>
              </DialogHeader>

              <PlanForm
                formData={formData}
                setFormData={
                  setFormData
                }
                featureInput={
                  featureInput
                }
                setFeatureInput={
                  setFeatureInput
                }
                onFeatureAdd={
                  handleFeatureAdd
                }
                onFeatureRemove={
                  handleFeatureRemove
                }
              />

              <DialogFooter className="flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() =>
                    setIsCreateDialogOpen(
                      false
                    )
                  }
                  className="h-11 w-full rounded-xl sm:w-auto"
                >
                  Cancel
                </Button>

                <Button
                  onClick={
                    handleCreatePlan
                  }
                  disabled={
                    isProcessing ||
                    !formData.name.trim()
                  }
                  className="h-11 w-full gap-2 rounded-xl sm:w-auto"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}

                  Create Plan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ====================================== */}
          {/* EDIT */}
          {/* ====================================== */}

          <Dialog
            open={isEditDialogOpen}
            onOpenChange={
              setIsEditDialogOpen
            }
          >
            <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-3xl border-border/40 bg-card/95 shadow-2xl backdrop-blur-2xl sm:w-full">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="rounded-xl border border-primary/20 bg-primary/10 p-2">
                    <Edit className="h-5 w-5 text-primary" />
                  </div>

                  <span className="truncate">
                    Edit Plan:{' '}
                    {selectedPlan?.name}
                  </span>
                </DialogTitle>

                <DialogDescription>
                  Update the plan details and
                  pricing.
                </DialogDescription>
              </DialogHeader>

              <PlanForm
                formData={formData}
                setFormData={
                  setFormData
                }
                featureInput={
                  featureInput
                }
                setFeatureInput={
                  setFeatureInput
                }
                onFeatureAdd={
                  handleFeatureAdd
                }
                onFeatureRemove={
                  handleFeatureRemove
                }
              />

              <DialogFooter className="flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() =>
                    setIsEditDialogOpen(
                      false
                    )
                  }
                  className="h-11 w-full rounded-xl sm:w-auto"
                >
                  Cancel
                </Button>

                <Button
                  onClick={
                    handleUpdatePlan
                  }
                  disabled={
                    isProcessing ||
                    !formData.name.trim()
                  }
                  className="h-11 w-full gap-2 rounded-xl sm:w-auto"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ====================================== */}
          {/* DEACTIVATE */}
          {/* ====================================== */}

          <AlertDialog
            open={isDeleteDialogOpen}
            onOpenChange={
              setIsDeleteDialogOpen
            }
          >
            <AlertDialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2 text-rose-500">
                  <AlertTriangle className="h-5 w-5 shrink-0" />

                  <span>
                    Deactivate Plan?
                  </span>
                </AlertDialogTitle>

                <AlertDialogDescription className="text-left leading-6">
                  Are you sure you want to
                  deactivate{' '}
                  <strong>
                    {selectedPlan?.name}
                  </strong>
                  ?

                  {selectedPlan &&
                    selectedPlan.subscriber_count >
                      0 && (
                      <span className="mt-3 block rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-500">
                        ⚠️ This plan has{' '}
                        {
                          selectedPlan.subscriber_count
                        }{' '}
                        active subscribers.
                        Deactivating it will
                        prevent new signups but
                        existing subscribers
                        will remain active.
                      </span>
                    )}

                  {(!selectedPlan ||
                    selectedPlan.subscriber_count ===
                      0) && (
                    <span className="mt-3 block text-sm text-muted-foreground">
                      This action can be reversed
                      by reactivating the plan
                      later.
                    </span>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
                <AlertDialogCancel className="mt-0 h-11 w-full rounded-xl sm:w-auto">
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={
                    handleDeletePlan
                  }
                  className="h-11 w-full rounded-xl bg-rose-500 hover:bg-rose-600 sm:w-auto"
                  disabled={isProcessing}
                >
                  {isProcessing && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}

                  Deactivate Plan
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}

// ============================================
// EMPTY PLAN STATE
// ============================================

function EmptyPlans({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/40">
        <Crown className="h-7 w-7 text-muted-foreground/50" />
      </div>

      <p className="mt-4 font-bold">
        No subscription plans
      </p>

      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Create your first subscription plan
        to get started.
      </p>

      <Button
        variant="outline"
        onClick={onCreate}
        className="mt-4 h-10 rounded-xl"
      >
        <Plus className="mr-2 h-4 w-4" />
        Create Plan
      </Button>
    </div>
  );
}

// ============================================
// EMPTY SUBSCRIBERS
// ============================================

function EmptySubscribers({
  statusFilter,
}: {
  statusFilter: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/40">
        <Users className="h-7 w-7 text-muted-foreground/50" />
      </div>

      <p className="mt-4 font-bold">
        No subscribers found
      </p>

      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {statusFilter !== 'all'
          ? `No ${statusFilter} subscribers found.`
          : 'No users have subscribed yet.'}
      </p>
    </div>
  );
}

// ============================================
// SKELETON
// ============================================

function AdminSubscriptionsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
        <div className="space-y-5 sm:space-y-6">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />

              <div className="space-y-2">
                <Skeleton className="h-7 w-52 sm:w-64" />
                <Skeleton className="h-4 w-40 sm:w-48" />
              </div>
            </div>

            <Skeleton className="h-11 w-full rounded-xl sm:w-32" />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[...Array(4)].map(
              (_, i) => (
                <Skeleton
                  key={i}
                  className="h-28 rounded-2xl"
                />
              )
            )}
          </div>

          <Skeleton className="h-11 w-full rounded-2xl" />

          <div className="space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl sm:hidden" />
            <Skeleton className="hidden h-96 w-full rounded-2xl sm:block" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// ERROR BOUNDARY
// ============================================

export default function AdminSubscriptionsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Admin subscriptions page error:',
          error
        );
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminSubscriptionsContent />
    </ErrorBoundary>
  );
}