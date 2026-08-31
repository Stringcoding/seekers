// app/(admin)/admin/subscriptions/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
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
  TrendingUp,
  Save,
  AlertCircle,
  X,
  Shield,
  Gem,
  Diamond,
  Star,
  Check,
  AlertTriangle,
  Sparkles,
  Calendar,
  CreditCard,
  Zap,
  ArrowUpRight,
  Minus,
  BookOpen,
  Percent,
  Timer,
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
// CONSTANTS
// ============================================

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
    {
      label: string;
      icon: typeof CheckCircle2;
      color: string;
    }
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
      color:
        'bg-rose-500/10 text-rose-500 border-rose-500/20',
    },
    past_due: {
      label: 'Past Due',
      icon: AlertCircle,
      color:
        'bg-rose-500/10 text-rose-500 border-rose-500/20',
    },
    paused: {
      label: 'Paused',
      icon: Clock,
      color:
        'bg-blue-500/10 text-blue-500 border-blue-500/20',
    },
  };

  const statusConfig = config[status] || config.active;
  const IconComponent = statusConfig.icon;

  return (
    <Badge className={statusConfig.color}>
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

// ============================================
// FORM FIELD COMPONENTS
// ============================================

interface FieldProps {
  label: string;
  description?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

function FormField({
  label,
  description,
  required,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="space-y-0.5">
        <label className="text-sm font-semibold tracking-tight">
          {label}
          {required && (
            <span className="ml-1 text-rose-500">*</span>
          )}
        </label>

        {description && (
          <p className="text-[11px] leading-4 text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {children}
    </div>
  );
}

interface NativeSelectProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

function NativeSelect({
  value,
  onChange,
  children,
  className,
  disabled,
}: NativeSelectProps) {
  return (
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'flex h-11 w-full appearance-none rounded-xl border border-border/60',
          'bg-background/70 px-3 pr-10 text-sm font-medium',
          'outline-none transition-all',
          'hover:border-border',
          'focus:border-primary focus:ring-2 focus:ring-primary/20',
          'disabled:cursor-not-allowed disabled:opacity-60',
          className
        )}
      >
        {children}
      </select>

      <ChevronDownIcon />
    </div>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
    >
      <path
        d="m5 7.5 5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ============================================
// PLAN FORM COMPONENT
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
    <div className="space-y-5 py-2 sm:space-y-6 sm:py-3">

      {/* ========================================
          BASIC INFORMATION
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-border/50 bg-muted/[0.14]">
        <div className="border-b border-border/40 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-4.5 w-4.5" />
            </div>

            <div>
              <h3 className="text-sm font-bold">
                Basic Information
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Give your subscription plan a clear identity.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          <FormField
            label="Plan Name"
            required
            description="The name users will see when choosing a plan."
          >
            <Input
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              placeholder="e.g. Premium Monthly"
              className="h-11 rounded-xl border-border/60 bg-background/70"
            />
          </FormField>

          <FormField
            label="Description"
            description="A short explanation of what this plan offers."
            className="sm:col-span-2"
          >
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              placeholder="Give users a quick overview of this subscription plan..."
              className="min-h-[96px] resize-none rounded-xl border-border/60 bg-background/70"
              rows={3}
            />
          </FormField>
        </div>
      </section>

      {/* ========================================
          PRICING & INTERVAL
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-border/50 bg-muted/[0.14]">
        <div className="border-b border-border/40 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
              <CreditCard className="h-4.5 w-4.5" />
            </div>

            <div>
              <h3 className="text-sm font-bold">
                Pricing & Billing
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Configure how users will be charged.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
          <FormField
            label="Price"
            required
            description="Amount charged to the subscriber."
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                {formData.currency === 'NGN'
                  ? '₦'
                  : formData.currency === 'GBP'
                    ? '£'
                    : formData.currency === 'EUR'
                      ? '€'
                      : '$'}
              </span>

              <Input
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price:
                      parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="29"
                className="h-11 rounded-xl border-border/60 bg-background/70 pl-8"
              />
            </div>
          </FormField>

          <FormField
            label="Currency"
            description="Currency used for the plan price."
          >
            <NativeSelect
              value={formData.currency}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  currency: value,
                })
              }
            >
              <option value="USD">USD — US Dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="NGN">NGN — Nigerian Naira</option>
            </NativeSelect>
          </FormField>

          <FormField
            label="Billing Interval"
            required
            description="How frequently the plan renews."
          >
            <NativeSelect
              value={formData.interval}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  interval: value as IntervalType,
                })
              }
            >
              {INTERVAL_OPTIONS.map((interval) => (
                <option key={interval.value} value={interval.value}>
                  {interval.icon} {interval.label} — {interval.duration}
                  {interval.badge && ` (${interval.badge})`}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        </div>

        {/* Interval Preview Badge */}
        {formData.interval && (
          <div className="px-4 pb-4 sm:px-5">
            <div className="flex items-center gap-2 rounded-xl bg-muted/20 p-3 border border-border/40">
              <span className="text-lg">{getIntervalIcon(formData.interval)}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">
                    {getIntervalLabel(formData.interval)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({getIntervalDuration(formData.interval)})
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-bold">
                    {formatCurrency(formData.price, formData.currency)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    / {formData.interval}
                  </span>
                  {getIntervalBadge(formData.interval) && (
                    <Badge className={cn(
                      'text-[10px] font-bold px-2 py-0.5',
                      formData.interval === 'yearly' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                      formData.interval === 'biannual' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                      formData.interval === 'quarterly' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      'bg-rose-500/10 text-rose-500 border-rose-500/20'
                    )}>
                      {getIntervalBadge(formData.interval)}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ========================================
          USAGE LIMITS
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-border/50 bg-muted/[0.14]">
        <div className="border-b border-border/40 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              <Zap className="h-4.5 w-4.5" />
            </div>

            <div>
              <h3 className="text-sm font-bold">
                Usage Limits
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Control how much access subscribers receive.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
          <FormField
            label="Assessments / Month"
            required
            description="Maximum assessments a subscriber can take."
          >
            <div className="relative">
              <Input
                type="number"
                min="0"
                value={
                  formData.max_assessments_per_month
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    max_assessments_per_month:
                      parseInt(e.target.value) || 0,
                  })
                }
                placeholder="10"
                className="h-11 rounded-xl border-border/60 bg-background/70 pr-16"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-muted-foreground">
                / month
              </span>
            </div>
          </FormField>

          <FormField
            label="Courses / Month"
            description="Maximum courses available per month."
          >
            <div className="relative">
              <Input
                type="number"
                min="0"
                value={
                  formData.max_courses_per_month
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    max_courses_per_month:
                      parseInt(e.target.value) || 0,
                  })
                }
                placeholder="999"
                className="h-11 rounded-xl border-border/60 bg-background/70 pr-16"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-muted-foreground">
                / month
              </span>
            </div>
          </FormField>

          <FormField
            label="Trial Period"
            description="Number of free trial days."
          >
            <div className="relative">
              <Input
                type="number"
                min="0"
                value={formData.trial_days}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    trial_days:
                      parseInt(e.target.value) || 0,
                  })
                }
                placeholder="7"
                className="h-11 rounded-xl border-border/60 bg-background/70 pr-14"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-muted-foreground">
                days
              </span>
            </div>
          </FormField>
        </div>
      </section>

      {/* ========================================
          FEATURES
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-border/50 bg-muted/[0.14]">
        <div className="border-b border-border/40 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
              <Check className="h-4.5 w-4.5" />
            </div>

            <div>
              <h3 className="text-sm font-bold">
                Plan Features
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Highlight the benefits included in this plan.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <CheckCircle2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={featureInput}
                onChange={(e) =>
                  setFeatureInput(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onFeatureAdd();
                  }
                }}
                placeholder="e.g. Unlimited course access"
                className="h-11 rounded-xl border-border/60 bg-background/70 pl-10"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={onFeatureAdd}
              disabled={!featureInput.trim()}
              className="h-11 rounded-xl gap-2 px-4 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Add Feature</span>
            </Button>
          </div>

          {formData.features.length > 0 ? (
            <div className="rounded-xl border border-border/40 bg-background/40 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold">
                  Included Features
                </p>

                <Badge
                  variant="secondary"
                  className="rounded-lg text-[10px]"
                >
                  {formData.features.length}{' '}
                  {formData.features.length === 1
                    ? 'feature'
                    : 'features'}
                </Badge>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {formData.features.map(
                  (feature: string, index: number) => (
                    <div
                      key={`${feature}-${index}`}
                      className="group flex min-h-10 items-center justify-between gap-3 rounded-xl border border-border/40 bg-card px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        </div>

                        <span className="truncate text-sm">
                          {feature}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onFeatureRemove(index)
                        }
                        aria-label={`Remove ${feature}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border/60 bg-background/30 px-4 py-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-muted-foreground/30" />

              <p className="mt-2 text-sm font-medium">
                No features added yet
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Add the benefits users will receive with
                this plan.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ========================================
          AVAILABILITY
      ======================================== */}

      <section className="overflow-hidden rounded-2xl border border-border/50 bg-muted/[0.14]">
        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                formData.is_active
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {formData.is_active ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold">
                Plan Availability
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                {formData.is_active
                  ? 'This plan is currently available for new subscriptions.'
                  : 'This plan is hidden from new subscriptions.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.is_active}
            aria-label="Toggle plan availability"
            onClick={() =>
              setFormData({
                ...formData,
                is_active: !formData.is_active,
              })
            }
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2',
              formData.is_active
                ? 'bg-emerald-500'
                : 'bg-muted-foreground/30'
            )}
          >
            <span
              className={cn(
                'absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200',
                formData.is_active
                  ? 'left-6'
                  : 'left-1'
              )}
            />
          </button>
        </div>
      </section>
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

  const { addError, addSuccess } = useToast();

  // ============================================
  // STATE
  // ============================================

  const [plans, setPlans] = useState<
    SubscriptionPlan[]
  >([]);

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

  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);

  // ============================================
  // FORM STATE
  // ============================================

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    features: [] as string[],
    max_assessments_per_month: 10,
    max_courses_per_month: 999,
    price: 29,
    currency: 'USD',
    interval: 'monthly' as IntervalType,
    trial_days: 7,
    is_active: true,
  });

  const [featureInput, setFeatureInput] =
    useState('');

  // ============================================
  // CHECK ADMIN ACCESS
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
      // 1. Fetch subscription plans
      const {
        data: plansData,
        error: plansError,
      } = await supabase
        .from('academy_subscription_plans')
        .select('*')
        .order(
          'max_assessments_per_month',
          {
            ascending: true,
          }
        );

      if (plansError) throw plansError;

      // Get prices and subscriber counts
      const plansWithData =
        await Promise.all(
          (plansData || []).map(
            async (plan: any) => {
              const {
                data: priceData,
              } = await supabase
                .from('academy_product_prices')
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
                .from('academy_subscriptions')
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
                  priceData?.currency || 'USD',
                interval: (priceData?.interval ||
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

      // 2. Fetch subscriptions
      let subscriptionsQuery = supabase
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
      } = await subscriptionsQuery;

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
                ?.name || 'Unknown Plan',
            plan_max_assessments:
              sub
                .academy_subscription_plans
                ?.max_assessments_per_month ||
              10,
          })
        );

      setSubscriptions(
        transformedSubscriptions
      );

      // 3. Calculate stats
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
      if (isMounted && isAdmin) {
        await fetchData();
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [isAdmin, fetchData]);

  // ============================================
  // CRUD HANDLERS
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
      // 1. Create product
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
            formData.description || null,
          product_type: 'subscription',
          resource_type: 'subscription_plan',
          is_active: true,
        })
        .select()
        .single();

      if (productError) {
        throw productError;
      }

      // 2. Create subscription plan
      const {
        data: plan,
        error: planError,
      } = await supabase
        .from('academy_subscription_plans')
        .insert({
          product_id: product.id,
          name: formData.name,
          description:
            formData.description || null,
          features: formData.features,
          max_assessments_per_month:
            formData.max_assessments_per_month,
          max_courses_per_month:
            formData.max_courses_per_month,
          is_active: formData.is_active,
        })
        .select()
        .single();

      if (planError) {
        throw planError;
      }

      // 3. Create price
      const { error: priceError } =
        await supabase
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
            formData.description || null,
          features: formData.features,
          max_assessments_per_month:
            formData.max_assessments_per_month,
          max_courses_per_month:
            formData.max_courses_per_month,
          is_active: formData.is_active,
          updated_at:
            new Date().toISOString(),
        })
        .eq('id', selectedPlan.id);

      if (error) {
        throw error;
      }

      // Update price
      const { error: priceError } =
        await supabase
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
        .from('academy_subscription_plans')
        .update({
          is_active: false,
          updated_at:
            new Date().toISOString(),
        })
        .eq('id', selectedPlan.id);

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

  const handleCancelSubscription = async (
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
      const { error } = await supabase
        .from('academy_subscriptions')
        .update({
          status: 'cancelled',
          updated_at:
            new Date().toISOString(),
        })
        .eq('id', subscriptionId);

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
      features: plan.features || [],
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
      is_active: plan.is_active,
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
    setSelectedSubscription(subscription);
    setIsViewDialogOpen(true);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return <AdminSubscriptionsSkeleton />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md p-8 text-center">
          <Shield className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />

          <h2 className="text-2xl font-bold">
            Access Denied
          </h2>

          <p className="mt-2 text-muted-foreground">
            You don't have permission to view
            this page.
          </p>

          <Button
            onClick={() =>
              router.push('/admin')
            }
            className="mt-4"
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-4 sm:py-6">

        {/* ========================================
            HEADER
        ======================================== */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Crown className="h-5 w-5 text-primary" />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold tracking-tight sm:text-2xl md:text-3xl">
                Subscription Management
              </h1>

              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Manage subscription plans and subscribers
              </p>
            </div>
          </div>

          <Button
            onClick={handleCreateClick}
            className="h-11 w-full gap-2 rounded-xl sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Create Plan
          </Button>
        </div>

        {/* ========================================
            STATS
        ======================================== */}

        {stats && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between gap-2">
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

            <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between gap-2">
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

            <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between gap-2">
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

            <Card className="rounded-2xl border-border/40 bg-card/60 p-3 backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                    Assessments Used
                  </p>

                  <p className="mt-1 text-xl font-bold sm:text-2xl">
                    {stats.total_assessments_available >
                    0
                      ? `${Math.round(
                          (stats.total_assessments_used /
                            stats.total_assessments_available) *
                            100
                        )}%`
                      : '0%'}
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 sm:h-10 sm:w-10">
                  <TrendingUp className="h-4 w-4 text-blue-500 sm:h-5 sm:w-5" />
                </div>
              </div>

              <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">
                {stats.total_assessments_used} of{' '}
                {stats.total_assessments_available}
              </p>
            </Card>
          </div>
        )}

        {/* ========================================
            TABS
        ======================================== */}

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid h-12 w-full grid-cols-2 rounded-2xl bg-muted/20 p-1">
            <TabsTrigger
              value="plans"
              className="rounded-xl gap-2 text-xs sm:text-sm"
            >
              <Crown className="h-4 w-4" />
              Plans
            </TabsTrigger>

            <TabsTrigger
              value="subscribers"
              className="rounded-xl gap-2 text-xs sm:text-sm"
            >
              <Users className="h-4 w-4" />
              Subscribers
            </TabsTrigger>
          </TabsList>

          {/* ========================================
              PLANS TAB
          ======================================== */}

          <TabsContent
            value="plans"
            className="mt-5 sm:mt-6"
          >
            <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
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
                      plans.map((plan) => (
                        <TableRow
                          key={plan.id}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/30">
                                {getPlanIcon(
                                  plan.max_assessments_per_month
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="font-bold">
                                  {plan.name}
                                </p>

                                <p className="line-clamp-1 text-xs text-muted-foreground">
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

                            {/* Interval Badge */}
                            {getIntervalBadge(plan.interval) && (
                              <Badge className={cn(
                                'ml-1.5 text-[9px] px-1.5 py-0 font-bold',
                                plan.interval === 'yearly' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                                plan.interval === 'biannual' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                plan.interval === 'quarterly' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                'bg-rose-500/10 text-rose-500 border-rose-500/20'
                              )}>
                                {getIntervalBadge(plan.interval)}
                              </Badge>
                            )}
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
                              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Active
                              </Badge>
                            ) : (
                              <Badge className="border-rose-500/20 bg-rose-500/10 text-rose-500">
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
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="py-12 text-center"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <Crown className="h-10 w-10 text-muted-foreground/40" />

                            <p className="font-bold">
                              No subscription plans
                            </p>

                            <p className="text-sm text-muted-foreground">
                              Create your first plan
                              to get started
                            </p>

                            <Button
                              variant="outline"
                              onClick={
                                handleCreateClick
                              }
                              className="mt-2 gap-2 rounded-xl"
                            >
                              <Plus className="h-4 w-4" />
                              Create Plan
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* ========================================
              SUBSCRIBERS TAB
          ======================================== */}

          <TabsContent
            value="subscribers"
            className="mt-5 sm:mt-6"
          >
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) =>
                      setSearchQuery(
                        e.target.value
                      )
                    }
                    className="h-11 rounded-xl border-border/60 bg-background/50 pl-10"
                  />
                </div>

                <div className="relative sm:w-[190px]">
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value
                      )
                    }
                    className="h-11 w-full appearance-none rounded-xl border border-border/60 bg-background/50 px-3 pr-10 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="all">
                      All Status
                    </option>
                    <option value="active">
                      Active
                    </option>
                    <option value="cancelled">
                      Cancelled
                    </option>
                    <option value="expired">
                      Expired
                    </option>
                    <option value="past_due">
                      Past Due
                    </option>
                    <option value="paused">
                      Paused
                    </option>
                  </select>

                  <ChevronDownIcon />
                </div>

                <Button
                  variant="outline"
                  onClick={() => {
                    setIsLoading(true);
                    fetchData();
                  }}
                  className="h-11 rounded-xl border-border/60 px-4 gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </Button>
              </div>

              <Card className="overflow-hidden rounded-2xl border-border/40 bg-card/60 backdrop-blur-xl">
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
                      {subscriptions.length >
                      0 ? (
                        subscriptions
                          .filter((sub) => {
                            if (!searchQuery) {
                              return true;
                            }

                            const search =
                              searchQuery.toLowerCase();

                            return (
                              sub.user_name
                                .toLowerCase()
                                .includes(
                                  search
                                ) ||
                              sub.user_email
                                .toLowerCase()
                                .includes(
                                  search
                                ) ||
                              sub.plan_name
                                .toLowerCase()
                                .includes(
                                  search
                                )
                            );
                          })
                          .map((sub) => (
                            <TableRow
                              key={sub.id}
                            >
                              <TableCell>
                                <div>
                                  <p className="font-medium">
                                    {
                                      sub.user_name
                                    }
                                  </p>

                                  <p className="text-xs text-muted-foreground">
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
                                  <span className="font-medium">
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
                                      sub.assessments_limit >
                                      0
                                        ? (sub.assessments_used_this_month /
                                            sub.assessments_limit) *
                                          100
                                        : 0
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
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>

                                  {sub.status ===
                                    'active' && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-rose-500 hover:text-rose-500"
                                      onClick={() =>
                                        handleCancelSubscription(
                                          sub.id
                                        )
                                      }
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-12 text-center"
                          >
                            <div className="flex flex-col items-center gap-2">
                              <Users className="h-10 w-10 text-muted-foreground/40" />

                              <p className="font-bold">
                                No subscribers found
                              </p>

                              <p className="text-sm text-muted-foreground">
                                {statusFilter !==
                                'all'
                                  ? `No ${statusFilter} subscribers found`
                                  : 'No users have subscribed yet'}
                              </p>
                            </div>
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

        {/* ========================================
            VIEW SUBSCRIPTION DIALOG
        ======================================== */}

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

                Subscription Details
              </DialogTitle>

              <DialogDescription>
                Detailed information about this
                subscription
              </DialogDescription>
            </DialogHeader>

            {selectedSubscription && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-border/40 bg-muted/20 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      User
                    </p>

                    <p className="font-medium">
                      {
                        selectedSubscription.user_name
                      }
                    </p>

                    <p className="break-all text-xs text-muted-foreground">
                      {
                        selectedSubscription.user_email
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Plan
                    </p>

                    <p className="font-medium">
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

                    <p className="font-medium">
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

                    <p className="font-medium">
                      {formatDate(
                        selectedSubscription.started_at
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Expires
                    </p>

                    <p className="font-medium">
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

        {/* ========================================
            CREATE PLAN DIALOG
        ======================================== */}

        <Dialog
          open={isCreateDialogOpen}
          onOpenChange={
            setIsCreateDialogOpen
          }
        >
          <DialogContent className="flex max-h-[92vh] w-[calc(100%-1rem)] max-w-2xl flex-col overflow-hidden rounded-3xl border-border/40 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl sm:w-[calc(100%-2rem)]">
            <DialogHeader className="shrink-0 border-b border-border/40 px-4 py-4 sm:px-6 sm:py-5">
              <DialogTitle className="flex items-center gap-3 text-lg sm:text-xl">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                  <Plus className="h-5 w-5 text-primary" />
                </div>

                <div className="min-w-0">
                  <span className="block truncate">
                    Create Subscription Plan
                  </span>

                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground sm:text-sm">
                    Configure pricing, limits and
                    features.
                  </span>
                </div>
              </DialogTitle>

              <DialogDescription className="sr-only">
                Create a new subscription plan
                for your users.
              </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
              <PlanForm
                formData={formData}
                setFormData={setFormData}
                featureInput={featureInput}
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
            </div>

            <DialogFooter className="shrink-0 border-t border-border/40 bg-card/95 px-4 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
              <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    setIsCreateDialogOpen(
                      false
                    )
                  }
                  disabled={isProcessing}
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
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ========================================
            EDIT PLAN DIALOG
        ======================================== */}

        <Dialog
          open={isEditDialogOpen}
          onOpenChange={
            setIsEditDialogOpen
          }
        >
          <DialogContent className="flex max-h-[92vh] w-[calc(100%-1rem)] max-w-2xl flex-col overflow-hidden rounded-3xl border-border/40 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl sm:w-[calc(100%-2rem)]">
            <DialogHeader className="shrink-0 border-b border-border/40 px-4 py-4 sm:px-6 sm:py-5">
              <DialogTitle className="flex items-center gap-3 text-lg sm:text-xl">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                  <Edit className="h-5 w-5 text-primary" />
                </div>

                <div className="min-w-0">
                  <span className="block truncate">
                    Edit Plan
                  </span>

                  {selectedPlan?.name && (
                    <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground sm:text-sm">
                      {selectedPlan.name}
                    </span>
                  )}
                </div>
              </DialogTitle>

              <DialogDescription className="sr-only">
                Update the plan details and
                pricing.
              </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
              <PlanForm
                formData={formData}
                setFormData={setFormData}
                featureInput={featureInput}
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
            </div>

            <DialogFooter className="shrink-0 border-t border-border/40 bg-card/95 px-4 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
              <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    setIsEditDialogOpen(
                      false
                    )
                  }
                  disabled={isProcessing}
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
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ========================================
            DEACTIVATE DIALOG
        ======================================== */}

        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={
            setIsDeleteDialogOpen
          }
        >
          <AlertDialogContent className="w-[calc(100%-1.5rem)] rounded-3xl sm:w-full">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-rose-500">
                <AlertTriangle className="h-5 w-5" />
                Deactivate Plan?
              </AlertDialogTitle>

              <AlertDialogDescription>
                Are you sure you want to
                deactivate{' '}
                <strong>
                  {selectedPlan?.name}
                </strong>
                ?

                {selectedPlan &&
                  selectedPlan.subscriber_count >
                    0 && (
                    <span className="mt-2 block text-amber-500">
                      ⚠️ This plan has{' '}
                      {
                        selectedPlan.subscriber_count
                      }{' '}
                      active subscribers.
                      Deactivating it will
                      prevent new signups but
                      existing subscribers will
                      remain active.
                    </span>
                  )}

                {(!selectedPlan ||
                  selectedPlan.subscriber_count ===
                    0) && (
                  <span className="mt-2 block text-muted-foreground">
                    This action can be reversed
                    by reactivating the plan
                    later.
                  </span>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row">
              <AlertDialogCancel className="mt-0 w-full rounded-xl sm:w-auto">
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                onClick={
                  handleDeletePlan
                }
                className="w-full rounded-xl bg-rose-500 hover:bg-rose-600 sm:w-auto"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}

                Deactivate Plan
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

// ============================================
// SKELETON
// ============================================

function AdminSubscriptionsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-4 sm:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56 sm:w-64" />
            <Skeleton className="h-4 w-44 sm:w-48" />
          </div>

          <Skeleton className="h-11 w-full rounded-xl sm:w-32" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-24 rounded-2xl"
            />
          ))}
        </div>

        <Skeleton className="h-12 w-full rounded-2xl" />

        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    </div>
  );
}

// ============================================
// EXPORT WITH ERROR BOUNDARY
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