'use client';

import { useState, useEffect } from 'react';
import {
  Link,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart,
  PieChart,
  Activity,
  Clock,
  Calendar,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  Download,
  Printer,
  Eye,
  Share2,
  MoreVertical,
  Grid,
  List,
  LayoutGrid,
  List as ListIcon,
  Hash,
  Tag,
  Layers,
  Target,
  Flag,
  Rocket,
  Crown,
  Medal,
  Trophy,
  Sparkles,
  Award,
  Shield,
  Zap,
  Star,
  UserCheck,
  UserPlus,
  UserX,
  Briefcase,
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  MessageSquare,
  ThumbsUp,
  HelpCircle,
  Info,
  AlertCircle,
  CheckCircle,
  XCircle,
  Link2,
  ExternalLink,
  Copy,
  Share,
  QrCode,
  LineChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types
export interface ReferralStats {
  total_referrals: number;
  total_conversions: number;
  total_paid: number;
  total_commission: number;
  pending_commission: number;
  conversion_rate: number;
  average_commission: number;
  trend: 'up' | 'down' | 'stable';
  trend_percentage: number;
  top_referrers: { name: string; referrals: number; conversions: number; commission: number }[];
  top_jobs: { title: string; referrals: number; conversions: number; commission: number }[];
  monthly_stats: { month: string; referrals: number; conversions: number; commission: number }[];
  daily_stats: { date: string; referrals: number; conversions: number; commission: number }[];
  status_breakdown: { status: string; count: number; percentage: number }[];
}

export interface ReferralStatsProps {
  className?: string;
  stats?: ReferralStats;
  onStatClick?: (stat: string) => void;
  onReferrerClick?: (name: string) => void;
  onJobClick?: (title: string) => void;
  onStatusClick?: (status: string) => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  showCharts?: boolean;
  showTrends?: boolean;
  showTopLists?: boolean;
  timeRange?: 'day' | 'week' | 'month' | 'year';
  onTimeRangeChange?: (range: string) => void;
}

// Mock referral stats data
const MOCK_REFERRAL_STATS: ReferralStats = {
  total_referrals: 456,
  total_conversions: 234,
  total_paid: 156,
  total_commission: 45678,
  pending_commission: 12345,
  conversion_rate: 51.3,
  average_commission: 195,
  trend: 'up',
  trend_percentage: 15.6,
  top_referrers: [
    { name: 'Sarah Johnson', referrals: 45, conversions: 28, commission: 5600 },
    { name: 'Michael Chen', referrals: 38, conversions: 22, commission: 4400 },
    { name: 'Amara Okafor', referrals: 32, conversions: 18, commission: 3600 },
    { name: 'David Kim', referrals: 28, conversions: 16, commission: 3200 },
    { name: 'Emily Williams', referrals: 24, conversions: 14, commission: 2800 },
  ],
  top_jobs: [
    { title: 'AI Training Specialist', referrals: 56, conversions: 32, commission: 6400 },
    { title: 'Prompt Engineer', referrals: 48, conversions: 28, commission: 5600 },
    { title: 'Machine Learning Engineer', referrals: 42, conversions: 24, commission: 4800 },
    { title: 'Data Annotation Specialist', referrals: 38, conversions: 20, commission: 4000 },
    { title: 'Software Engineer - AI', referrals: 34, conversions: 18, commission: 3600 },
  ],
  monthly_stats: [
    { month: 'Jan', referrals: 45, conversions: 28, commission: 5600 },
    { month: 'Feb', referrals: 52, conversions: 30, commission: 6000 },
    { month: 'Mar', referrals: 48, conversions: 26, commission: 5200 },
    { month: 'Apr', referrals: 56, conversions: 32, commission: 6400 },
    { month: 'May', referrals: 62, conversions: 36, commission: 7200 },
    { month: 'Jun', referrals: 58, conversions: 34, commission: 6800 },
  ],
  daily_stats: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    referrals: Math.floor(Math.random() * 10) + 2,
    conversions: Math.floor(Math.random() * 6) + 1,
    commission: Math.floor(Math.random() * 500) + 100,
  })),
  status_breakdown: [
    { status: 'pending', count: 89, percentage: 19.5 },
    { status: 'converted', count: 78, percentage: 17.1 },
    { status: 'paid', count: 156, percentage: 34.2 },
    { status: 'expired', count: 133, percentage: 29.2 },
  ],
};

export const ReferralStats = ({
  className,
  stats: initialStats = MOCK_REFERRAL_STATS,
  onStatClick,
  onReferrerClick,
  onJobClick,
  onStatusClick,
  loading = false,
  variant = 'default',
  showCharts = true,
  showTrends = true,
  showTopLists = true,
  timeRange = 'month',
  onTimeRangeChange,
}: ReferralStatsProps) => {
  const { toast } = useToast();
  const [stats, setStats] = useState<any>(initialStats);
  const [hoveredItem, setHoveredItem] = useState<any>(null);
  const [selectedRange, setSelectedRange] = useState<any>(timeRange);
  const [activeTab, setActiveTab] = useState<'overview' | 'referrers' | 'jobs'>('overview');

  // Update stats when prop changes
  useEffect(() => {
    setStats(initialStats);
  }, [initialStats]);

  // Handle time range change
  const handleTimeRangeChange = (range: string) => {
    setSelectedRange(range);
    onTimeRangeChange?.(range);
  };

  // Format number
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get max value for chart
  const getMaxValue = (data: any[]) => {
    return Math.max(...data.map((d: any) => d.referrals)) * 1.2;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      'converted': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      'paid': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      'expired': 'bg-muted/50 text-muted-foreground border-border/80',
    };
    return colors[status as keyof typeof colors] || 'bg-muted/50 text-muted-foreground border-border/80';
  };

  // Loading state
  if (loading) {
    return (
      <Card className={cn('p-6 sm:p-8 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-44 rounded-2xl" />
            <Skeleton className="h-11 w-36 rounded-2xl" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-3', className)}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-primary/50 transition-all duration-300">
            <div className="text-2xl font-bold text-primary font-heading">{formatNumber(stats.total_referrals)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Referrals</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-emerald-500/50 transition-all duration-300">
            <div className="text-2xl font-bold text-emerald-500 font-heading">{formatNumber(stats.total_conversions)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Conversions</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-amber-500/50 transition-all duration-300">
            <div className="text-2xl font-bold text-amber-500 font-heading">{formatCurrency(stats.total_commission)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Commission</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-primary/50 transition-all duration-300">
            <div className="text-2xl font-bold text-primary font-heading">{stats.conversion_rate}%</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Conversion Rate</div>
          </div>
        </div>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Card className={cn('p-5 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/50">
          <h4 className="font-bold text-base font-heading flex items-center gap-2 text-foreground">
            <Link className="h-4 w-4 text-primary" />
            Referral Stats
          </h4>
          <Badge variant="outline" className="bg-background/50 backdrop-blur-md rounded-xl text-xs py-1 px-3">
            {stats.total_referrals} total
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Conversions</div>
            <div className="text-xl font-bold text-emerald-500 mt-0.5 font-heading">{stats.total_conversions}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Commission</div>
            <div className="text-xl font-bold text-amber-500 mt-0.5 font-heading">{formatCurrency(stats.total_commission)}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Pending</div>
            <div className="text-xl font-bold text-blue-500 mt-0.5 font-heading">{formatCurrency(stats.pending_commission)}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Rate</div>
            <div className="text-xl font-bold text-primary mt-0.5 font-heading">{stats.conversion_rate}%</div>
          </div>
        </div>
        {showTopLists && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="text-xs font-bold text-muted-foreground mb-2.5 uppercase tracking-wider">Top Referrers</div>
            <div className="space-y-2">
              {stats.top_referrers.slice(0, 3).map((referrer: any) => (
                <div key={referrer.name} className="flex items-center justify-between text-sm p-2 rounded-xl bg-background/40 dark:bg-slate-950/40 backdrop-blur-md border border-border/40">
                  <span className="font-semibold text-foreground truncate pr-2">{referrer.name}</span>
                  <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2 py-0.5 flex-shrink-0">
                    {referrer.referrals} refs
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    );
  }

  // Default variant (Glassmorphic Masterpiece)
  return (
    <Card className={cn('p-6 sm:p-8 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl relative overflow-hidden', className)}>
      {/* Ambient glow decorations */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
              <Link className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-xl font-heading text-foreground">Referral Statistics</h3>
              <p className="text-xs text-muted-foreground">Track engagement, conversion performance, and earnings</p>
            </div>
            <Badge variant="secondary" className="ml-2 bg-secondary/80 backdrop-blur-md rounded-xl px-3 py-1 font-semibold text-xs border border-white/10">
              {formatNumber(stats.total_referrals)} referrals
            </Badge>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl border border-border/80 shadow-sm">
              {['day', 'week', 'month', 'year'].map((range: any) => (
                <button
                  key={range}
                  onClick={() => handleTimeRangeChange(range)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-300 capitalize',
                    selectedRange === range
                      ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-md'
                      : 'hover:bg-muted/80 text-muted-foreground'
                  )}
                >
                  {range}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-10 px-4 rounded-2xl bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 hover:bg-muted/80 shadow-sm transition-all duration-300"
              onClick={() => {
                toast({ title: 'Statistics refreshed', description: 'Latest referral metrics loaded successfully.' });
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 p-1 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl border border-border/80 w-fit shadow-sm">
          {['overview', 'referrers', 'jobs'].map((tab: any) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 capitalize',
                activeTab === tab
                  ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-md'
                  : 'hover:bg-muted/80 text-muted-foreground'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('referrals')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Referrals</p>
                    <p className="text-2xl font-bold font-heading text-foreground mt-1">{formatNumber(stats.total_referrals)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner group-hover:scale-110 transition-transform">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-emerald-500/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('conversions')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Conversions</p>
                    <p className="text-2xl font-bold font-heading text-emerald-500 mt-1">{formatNumber(stats.total_conversions)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shadow-inner group-hover:scale-110 transition-transform">
                    <UserCheck className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-amber-500/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('commission')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Commission</p>
                    <p className="text-2xl font-bold font-heading text-amber-500 mt-1">{formatCurrency(stats.total_commission)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('rate')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Conversion Rate</p>
                    <p className="text-2xl font-bold font-heading text-primary mt-1">{stats.conversion_rate}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Trends Section */}
            {showTrends && (
              <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <div className="flex items-center justify-between mb-5">
                  <h4 className="font-bold text-base font-heading text-foreground">Referral Performance Trends</h4>
                  <Badge className={cn(
                    'gap-1.5 text-xs font-bold px-3 py-1 rounded-xl backdrop-blur-md border',
                    stats.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      stats.trend === 'down' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                        'bg-muted/50 text-muted-foreground border-border/80'
                  )}>
                    {stats.trend === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
                    {stats.trend === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
                    {stats.trend_percentage}% Growth Rate
                  </Badge>
                </div>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                      <div className="text-xs text-muted-foreground font-medium">Avg Commission</div>
                      <div className="text-2xl font-bold text-foreground mt-1 font-heading">{formatCurrency(stats.average_commission)}</div>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                      <div className="text-xs text-muted-foreground font-medium">Pending Payouts</div>
                      <div className="text-2xl font-bold text-blue-500 mt-1 font-heading">{formatCurrency(stats.pending_commission)}</div>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                      <div className="text-xs text-muted-foreground font-medium">Paid Referrals</div>
                      <div className="text-2xl font-bold text-emerald-500 mt-1 font-heading">{formatNumber(stats.total_paid)}</div>
                    </div>
                  </div>

                  {showCharts && (
                    <div className="h-40 flex items-end gap-1.5 pt-4 px-2 bg-background/40 dark:bg-slate-900/40 backdrop-blur-md rounded-2xl border border-border/40">
                      {stats.daily_stats.slice(-14).map((day: any, i: number) => {
                        const height = (day.referrals / getMaxValue(stats.daily_stats)) * 100;
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar relative">
                            <div
                              className="w-full bg-gradient-to-t from-primary to-purple-500 rounded-t-xl transition-all duration-300 hover:brightness-125 cursor-pointer shadow-md"
                              style={{ height: `${Math.max(height, 8)}%` }}
                              onMouseEnter={() => setHoveredItem(`day-${i}`)}
                              onMouseLeave={() => setHoveredItem(null)}
                            />
                            <span className="text-[9px] text-muted-foreground font-medium">
                              {new Date(day.date).getDate()}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Status Breakdown */}
            <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
              <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
                <PieChart className="h-4 w-4 text-primary" /> Status Breakdown
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.status_breakdown.map((status: any) => (
                  <div
                    key={status.status}
                    className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-4 rounded-2xl border border-border/40 hover:border-primary/50 transition-all duration-300 shadow-sm space-y-3"
                    onClick={() => onStatusClick?.(status.status)}
                  >
                    <div className="flex items-center justify-between">
                      <Badge className={cn('text-xs font-bold px-2.5 py-0.5 rounded-lg border backdrop-blur-md', getStatusColor(status.status))}>
                        {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
                      </Badge>
                      <span className="text-xs font-bold text-muted-foreground">{status.percentage}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-purple-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${status.percentage}%` }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-muted-foreground">
                      {status.count} referrals recorded
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Referrers Tab */}
        {activeTab === 'referrers' && showTopLists && (
          <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
            <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Top Referrers
            </h4>
            <div className="space-y-3.5">
              {stats.top_referrers.map((referrer: any, index: number) => (
                <div
                  key={referrer.name}
                  className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-4 rounded-2xl transition-all duration-300 border border-border/40 hover:border-primary/50 shadow-sm flex items-center justify-between"
                  onClick={() => onReferrerClick?.(referrer.name)}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shadow-inner">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{referrer.name}</div>
                      <div className="text-xs text-muted-foreground font-medium mt-0.5">
                        {referrer.referrals} referrals • {referrer.conversions} conversions ({Math.round((referrer.conversions / referrer.referrals) * 100)}% rate)
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-primary text-base font-heading">{formatCurrency(referrer.commission)}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Earned</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Jobs Tab */}
        {activeTab === 'jobs' && showTopLists && (
          <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
            <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" /> Top Referred Jobs
            </h4>
            <div className="space-y-3.5">
              {stats.top_jobs.map((job: any, index: number) => (
                <div
                  key={job.title}
                  className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-4 rounded-2xl transition-all duration-300 border border-border/40 hover:border-primary/50 shadow-sm flex items-center justify-between"
                  onClick={() => onJobClick?.(job.title)}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shadow-inner">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{job.title}</div>
                      <div className="text-xs text-muted-foreground font-medium mt-0.5">
                        {job.referrals} referrals • {job.conversions} conversions ({Math.round((job.conversions / job.referrals) * 100)}% rate)
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-primary text-base font-heading">{formatCurrency(job.commission)}</div>
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Commission</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Card>
  );
};

export default ReferralStats;