'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  BarChart,
  PieChart,
  Activity,
  Clock,
  Calendar,
  DollarSign,
  Users,
  Building2,
  MapPin,
  Star,
  Award,
  Shield,
  Zap,
  Sparkles,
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
  BarChart3,
  LineChart,
  PieChart as PieChartIcon,
  AreaChart,
  ScatterChart,
  RadarChart,
  CandlestickChart,
  Gauge,
  Timer,
  HelpCircle,
  Info,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types
export interface JobStats {
  total_jobs: number;
  active_jobs: number;
  featured_jobs: number;
  urgent_jobs: number;
  new_jobs_today: number;
  new_jobs_week: number;
  new_jobs_month: number;
  avg_salary: number;
  avg_salary_currency: string;
  top_categories: { name: string; count: number; percentage: number }[];
  top_types: { name: string; count: number; percentage: number }[];
  top_locations: { name: string; count: number; percentage: number }[];
  top_companies: { name: string; count: number; percentage: number }[];
  trend: 'up' | 'down' | 'stable';
  trend_percentage: number;
  daily_stats: { date: string; jobs: number }[];
  weekly_stats: { week: string; jobs: number }[];
  monthly_stats: { month: string; jobs: number }[];
}

export interface JobStatsProps {
  className?: string;
  stats?: JobStats;
  onStatClick?: (stat: string) => void;
  onCategoryClick?: (category: string) => void;
  onTypeClick?: (type: string) => void;
  onLocationClick?: (location: string) => void;
  onCompanyClick?: (company: string) => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  showCharts?: boolean;
  showTrends?: boolean;
  showTopLists?: boolean;
  timeRange?: 'day' | 'week' | 'month' | 'year';
  onTimeRangeChange?: (range: string) => void;
}

// Mock job stats data
const MOCK_JOB_STATS: JobStats = {
  total_jobs: 1622,
  active_jobs: 1456,
  featured_jobs: 234,
  urgent_jobs: 89,
  new_jobs_today: 45,
  new_jobs_week: 312,
  new_jobs_month: 1234,
  avg_salary: 85000,
  avg_salary_currency: 'USD',
  top_categories: [
    { name: 'AI Training', count: 456, percentage: 28 },
    { name: 'Data Annotation', count: 345, percentage: 21 },
    { name: 'Prompt Engineering', count: 234, percentage: 14 },
    { name: 'Machine Learning', count: 189, percentage: 12 },
    { name: 'Software Engineering', count: 156, percentage: 10 },
  ],
  top_types: [
    { name: 'Full-Time', count: 523, percentage: 32 },
    { name: 'Contract', count: 456, percentage: 28 },
    { name: 'Part-Time', count: 267, percentage: 16 },
    { name: 'One-Time Gig', count: 234, percentage: 14 },
    { name: 'Freelance', count: 142, percentage: 9 },
  ],
  top_locations: [
    { name: 'Remote', count: 890, percentage: 55 },
    { name: 'United States', count: 567, percentage: 35 },
    { name: 'Nigeria', count: 345, percentage: 21 },
    { name: 'United Kingdom', count: 234, percentage: 14 },
    { name: 'India', count: 189, percentage: 12 },
  ],
  top_companies: [
    { name: 'Mercor', count: 45, percentage: 15 },
    { name: 'Turing', count: 38, percentage: 12 },
    { name: 'Scale AI', count: 32, percentage: 10 },
    { name: 'Outlier', count: 28, percentage: 9 },
    { name: 'Alignerr', count: 15, percentage: 5 },
  ],
  trend: 'up',
  trend_percentage: 12.5,
  daily_stats: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    jobs: Math.floor(Math.random() * 50) + 20,
  })),
  weekly_stats: Array.from({ length: 12 }, (_, i) => ({
    week: `Week ${i + 1}`,
    jobs: Math.floor(Math.random() * 200) + 100,
  })),
  monthly_stats: Array.from({ length: 6 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
    jobs: Math.floor(Math.random() * 500) + 200,
  })),
};

export const JobStats = ({
  className,
  stats: initialStats = MOCK_JOB_STATS,
  onStatClick,
  onCategoryClick,
  onTypeClick,
  onLocationClick,
  onCompanyClick,
  loading = false,
  variant = 'default',
  showCharts = true,
  showTrends = true,
  showTopLists = true,
  timeRange = 'month',
  onTimeRangeChange,
}: JobStatsProps) => {
  const { toast } = useToast();
  const [stats, setStats] = useState<any>(initialStats);
  const [hoveredItem, setHoveredItem] = useState<any>(null);
  const [selectedRange, setSelectedRange] = useState<any>(timeRange);
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'trends'>('overview');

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
    return Math.max(...data.map((d: any) => d.jobs)) * 1.2;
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
            <div className="text-2xl font-bold text-primary font-heading">{formatNumber(stats.total_jobs)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Total Jobs</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-emerald-500/50 transition-all duration-300">
            <div className="text-2xl font-bold text-emerald-500 font-heading">{formatNumber(stats.active_jobs)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Active</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-amber-500/50 transition-all duration-300">
            <div className="text-2xl font-bold text-amber-500 font-heading">{formatNumber(stats.new_jobs_today)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">New Today</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-sm hover:border-primary/50 transition-all duration-300">
            <div className="text-2xl font-bold text-primary font-heading">{formatCurrency(stats.avg_salary)}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">Avg Salary</div>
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
            <Briefcase className="h-4 w-4 text-primary" />
            Job Statistics
          </h4>
          <Badge variant="outline" className="bg-background/50 backdrop-blur-md rounded-xl text-xs py-1 px-3">
            {stats.total_jobs} total
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Active</div>
            <div className="text-xl font-bold text-emerald-500 mt-0.5 font-heading">{formatNumber(stats.active_jobs)}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">New Today</div>
            <div className="text-xl font-bold text-amber-500 mt-0.5 font-heading">{stats.new_jobs_today}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Featured</div>
            <div className="text-xl font-bold text-primary mt-0.5 font-heading">{stats.featured_jobs}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 shadow-inner">
            <div className="text-muted-foreground text-xs font-medium">Urgent</div>
            <div className="text-xl font-bold text-destructive mt-0.5 font-heading">{stats.urgent_jobs}</div>
          </div>
        </div>
        {showTopLists && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="text-xs font-bold text-muted-foreground mb-2.5 uppercase tracking-wider">Top Categories</div>
            <div className="space-y-2">
              {stats.top_categories.slice(0, 3).map((cat: any) => (
                <div key={cat.name} className="flex items-center justify-between text-sm p-2 rounded-xl bg-background/40 dark:bg-slate-950/40 backdrop-blur-md border border-border/40">
                  <span className="font-semibold text-foreground truncate pr-2">{cat.name}</span>
                  <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2 py-0.5 flex-shrink-0">
                    {cat.count}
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
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-xl font-heading text-foreground">Job Statistics</h3>
              <p className="text-xs text-muted-foreground">Comprehensive insights on marketplace listings & metrics</p>
            </div>
            <Badge variant="secondary" className="ml-2 bg-secondary/80 backdrop-blur-md rounded-xl px-3 py-1 font-semibold text-xs border border-white/10">
              {formatNumber(stats.total_jobs)} jobs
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
                toast({ title: 'Statistics refreshed', description: 'Latest job metrics loaded successfully.' });
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 p-1 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl border border-border/80 w-fit shadow-sm">
          {['overview', 'categories', 'trends'].map((tab: any) => (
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
                onClick={() => onStatClick?.('total')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Jobs</p>
                    <p className="text-2xl font-bold font-heading text-foreground mt-1">{formatNumber(stats.total_jobs)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner group-hover:scale-110 transition-transform">
                    <Briefcase className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-emerald-500/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('active')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Active Jobs</p>
                    <p className="text-2xl font-bold font-heading text-emerald-500 mt-1">{formatNumber(stats.active_jobs)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shadow-inner group-hover:scale-110 transition-transform">
                    <Activity className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-amber-500/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('new')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">New Today</p>
                    <p className="text-2xl font-bold font-heading text-amber-500 mt-1">{stats.new_jobs_today}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>
              </Card>

              <Card
                className="p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
                onClick={() => onStatClick?.('salary')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Avg Salary</p>
                    <p className="text-2xl font-bold font-heading text-primary mt-1">{formatCurrency(stats.avg_salary)}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner group-hover:scale-110 transition-transform">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Trends Section */}
            {showTrends && (
              <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <div className="flex items-center justify-between mb-5">
                  <h4 className="font-bold text-base font-heading text-foreground">Job Trends & Growth</h4>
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
                      <div className="text-xs text-muted-foreground font-medium">This Week</div>
                      <div className="text-2xl font-bold text-foreground mt-1 font-heading">{formatNumber(stats.new_jobs_week)}</div>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                      <div className="text-xs text-muted-foreground font-medium">This Month</div>
                      <div className="text-2xl font-bold text-foreground mt-1 font-heading">{formatNumber(stats.new_jobs_month)}</div>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                      <div className="text-xs text-muted-foreground font-medium">Featured Listings</div>
                      <div className="text-2xl font-bold text-primary mt-1 font-heading">{stats.featured_jobs}</div>
                    </div>
                  </div>

                  {showCharts && (
                    <div className="h-40 flex items-end gap-1.5 pt-4 px-2 bg-background/40 dark:bg-slate-900/40 backdrop-blur-md rounded-2xl border border-border/40">
                      {stats.daily_stats.slice(-14).map((day: any, i: number) => {
                        const height = (day.jobs / getMaxValue(stats.daily_stats)) * 100;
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
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && showTopLists && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Top Categories */}
            <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
              <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary" /> Top Categories
              </h4>
              <div className="space-y-3.5">
                {stats.top_categories.map((cat: any) => (
                  <div
                    key={cat.name}
                    className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-3 rounded-2xl transition-all duration-300 border border-border/40 hover:border-primary/50 shadow-sm"
                    onClick={() => onCategoryClick?.(cat.name)}
                  >
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-bold text-foreground">{cat.name}</span>
                      <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2.5 py-0.5">
                        {cat.count} jobs
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-purple-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Top Types */}
            <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
              <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-500" /> Job Types
              </h4>
              <div className="space-y-3.5">
                {stats.top_types.map((type: any) => (
                  <div
                    key={type.name}
                    className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-3 rounded-2xl transition-all duration-300 border border-border/40 hover:border-emerald-500/50 shadow-sm"
                    onClick={() => onTypeClick?.(type.name)}
                  >
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-bold text-foreground">{type.name}</span>
                      <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2.5 py-0.5">
                        {type.count} jobs
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${type.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Top Locations */}
            <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
              <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500" /> Top Locations
              </h4>
              <div className="space-y-3.5">
                {stats.top_locations.map((loc: any) => (
                  <div
                    key={loc.name}
                    className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-3 rounded-2xl transition-all duration-300 border border-border/40 hover:border-amber-500/50 shadow-sm"
                    onClick={() => onLocationClick?.(loc.name)}
                  >
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-bold text-foreground">{loc.name}</span>
                      <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2.5 py-0.5">
                        {loc.count} jobs
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${loc.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Top Companies */}
            <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
              <h4 className="font-bold text-base font-heading mb-4 text-foreground flex items-center gap-2">
                <Building2 className="h-4 w-4 text-purple-500" /> Top Companies
              </h4>
              <div className="space-y-3.5">
                {stats.top_companies.map((company: any) => (
                  <div
                    key={company.name}
                    className="cursor-pointer hover:bg-background/80 dark:hover:bg-slate-900/80 p-3 rounded-2xl transition-all duration-300 border border-border/40 hover:border-purple-500/50 shadow-sm"
                    onClick={() => onCompanyClick?.(company.name)}
                  >
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-bold text-foreground">{company.name}</span>
                      <Badge variant="secondary" className="rounded-lg text-xs font-semibold px-2.5 py-0.5">
                        {company.count} jobs
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                      <div
                        className="h-full bg-gradient-to-r from-purple-400 to-pink-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${company.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Trends Tab */}
        {activeTab === 'trends' && showTrends && (
          <Card className="p-6 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
            <h4 className="font-bold text-base font-heading mb-5 text-foreground flex items-center gap-2">
              <LineChart className="h-4 w-4 text-primary" /> Weekly Job Trends
            </h4>
            <div className="space-y-4">
              {stats.weekly_stats.map((week: any) => (
                <div key={week.week} className="p-3.5 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-muted-foreground">{week.week}</span>
                    <span className="font-extrabold text-foreground">{week.jobs} jobs</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted/60 backdrop-blur-md overflow-hidden border border-border/40">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-purple-600 rounded-full transition-all duration-500 shadow-sm"
                      style={{ width: `${(week.jobs / getMaxValue(stats.weekly_stats)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-border/50 flex items-center justify-between text-sm p-4 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40">
              <span className="font-bold text-muted-foreground">Monthly Average Output</span>
              <span className="font-extrabold text-primary text-base">
                {Math.round(stats.monthly_stats.reduce((acc: number, m: any) => acc + m.jobs, 0) / stats.monthly_stats.length)} jobs / month
              </span>
            </div>
          </Card>
        )}
      </div>
    </Card>
  );
};

export default JobStats;