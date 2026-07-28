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
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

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

// =============================================
// COMPONENT
// =============================================

export const JobStats = ({
  className,
  stats: initialStats,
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
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<JobStats | null>(null);
  const [isLoading, setIsLoading] = useState(loading || !initialStats);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<string>(timeRange);
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'trends'>('overview');

  // Fetch real data from Supabase
  useEffect(() => {
    if (initialStats) {
      setStats(initialStats);
      setIsLoading(false);
      return;
    }

    const fetchJobStats = async () => {
      setIsLoading(true);

      try {
        // 1. Get job counts
        const { count: totalJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true });

        const { count: activeJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);

        const { count: featuredJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .eq('is_featured', true);

        const { count: urgentJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .eq('is_urgent', true);

        // 2. Get new jobs today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { count: newToday } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('posted_at', today.toISOString());

        // 3. Get new jobs this week
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const { count: newWeek } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('posted_at', weekAgo.toISOString());

        // 4. Get new jobs this month
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);

        const { count: newMonth } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('posted_at', monthAgo.toISOString());

        // 5. Get salary data
        const { data: salaryData } = await supabase
          .from('jobs')
          .select('salary_min, salary_max, salary_currency')
          .eq('is_active', true)
          .not('salary_min', 'is', null)
          .not('salary_max', 'is', null);

        let avgSalary = 0;
        let avgCurrency = 'USD';
        if (salaryData && salaryData.length > 0) {
          const total = salaryData.reduce((sum, job) => {
            return sum + ((job.salary_min || 0) + (job.salary_max || 0)) / 2;
          }, 0);
          avgSalary = Math.round(total / salaryData.length);
          avgCurrency = salaryData[0]?.salary_currency || 'USD';
        }

        // 6. Get top categories
        const { data: categoryData } = await supabase
          .from('job_categories')
          .select(`
            category_id,
            categories (
              name
            )
          `);

        const categoryMap = new Map<string, number>();
        categoryData?.forEach((item: any) => {
          const name = item.categories?.name || 'Uncategorized';
          categoryMap.set(name, (categoryMap.get(name) || 0) + 1);
        });

        const topCategories = Array.from(categoryMap.entries())
          .map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / (totalJobs || 1)) * 100),
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        // 7. Get top types (employment_type)
        const { data: typeData } = await supabase
          .from('jobs')
          .select('employment_type')
          .eq('is_active', true);

        const typeMap = new Map<string, number>();
        typeData?.forEach((job: any) => {
          const type = job.employment_type || 'unknown';
          typeMap.set(type, (typeMap.get(type) || 0) + 1);
        });

        const typeLabels: Record<string, string> = {
          'full-time': 'Full-Time',
          'contract': 'Contract',
          'part-time': 'Part-Time',
          'one-time-gig': 'One-Time Gig',
          'freelance': 'Freelance',
        };

        const topTypes = Array.from(typeMap.entries())
          .map(([key, count]) => ({
            name: typeLabels[key] || key.replace('-', ' '),
            count,
            percentage: Math.round((count / (activeJobs || 1)) * 100),
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        // 8. Get top locations (from countries array)
        const { data: locationData } = await supabase
          .from('jobs')
          .select('countries')
          .eq('is_active', true);

        const locationMap = new Map<string, number>();
        locationData?.forEach((job: any) => {
          if (job.countries && Array.isArray(job.countries)) {
            job.countries.forEach((country: string) => {
              locationMap.set(country, (locationMap.get(country) || 0) + 1);
            });
          }
        });

        const topLocations = Array.from(locationMap.entries())
          .map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / (activeJobs || 1)) * 100),
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        // 9. Get top companies
        const { data: companyData } = await supabase
          .from('jobs')
          .select(`
            company_id,
            companies (
              name
            )
          `)
          .eq('is_active', true);

        const companyMap = new Map<string, number>();
        companyData?.forEach((job: any) => {
          const name = job.companies?.name || 'Unknown';
          companyMap.set(name, (companyMap.get(name) || 0) + 1);
        });

        const topCompanies = Array.from(companyMap.entries())
          .map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / (activeJobs || 1)) * 100),
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        // 10. Generate daily stats (last 14 days)
        const dailyStats = [];
        for (let i = 13; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const startOfDay = new Date(date);
          startOfDay.setHours(0, 0, 0, 0);
          const endOfDay = new Date(date);
          endOfDay.setHours(23, 59, 59, 999);

          const { count } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .gte('posted_at', startOfDay.toISOString())
            .lte('posted_at', endOfDay.toISOString());

          dailyStats.push({
            date: date.toISOString().split('T')[0],
            jobs: count || 0,
          });
        }

        // 11. Weekly stats (last 8 weeks)
        const weeklyStats = [];
        for (let i = 7; i >= 0; i--) {
          const startDate = new Date();
          startDate.setDate(startDate.getDate() - (i * 7));
          const endDate = new Date(startDate);
          endDate.setDate(endDate.getDate() + 7);

          const { count } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .gte('posted_at', startDate.toISOString())
            .lt('posted_at', endDate.toISOString());

          weeklyStats.push({
            week: `Week ${8 - i}`,
            jobs: count || 0,
          });
        }

        // 12. Calculate trend
        const currentMonth = dailyStats.slice(-7).reduce((sum, d) => sum + d.jobs, 0);
        const previousMonth = dailyStats.slice(-14, -7).reduce((sum, d) => sum + d.jobs, 0);
        const trend = currentMonth > previousMonth ? 'up' : currentMonth < previousMonth ? 'down' : 'stable';
        const trendPercentage = previousMonth > 0 ? Math.round(((currentMonth - previousMonth) / previousMonth) * 100) : 0;

        // Build stats object
        const jobStats: JobStats = {
          total_jobs: totalJobs || 0,
          active_jobs: activeJobs || 0,
          featured_jobs: featuredJobs || 0,
          urgent_jobs: urgentJobs || 0,
          new_jobs_today: newToday || 0,
          new_jobs_week: newWeek || 0,
          new_jobs_month: newMonth || 0,
          avg_salary: avgSalary,
          avg_salary_currency: avgCurrency,
          top_categories: topCategories,
          top_types: topTypes,
          top_locations: topLocations,
          top_companies: topCompanies,
          trend: trend,
          trend_percentage: trendPercentage,
          daily_stats: dailyStats,
          weekly_stats: weeklyStats.slice(0, 6),
          monthly_stats: [],
        };

        setStats(jobStats);

      } catch (error: any) {
        console.error('Error fetching job stats:', error);
        addError('Failed to load job statistics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobStats();
  }, [initialStats, supabase, addError]);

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
    return Math.max(...data.map((d) => d.jobs)) * 1.2 || 100;
  };

  // Loading state
  if (isLoading) {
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

  if (!stats) {
    return (
      <Card className={cn('p-8 text-center rounded-3xl bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl', className)}>
        <div className="p-4 rounded-3xl bg-primary/10 border border-primary/20 text-primary w-16 h-16 mx-auto flex items-center justify-center mb-4 shadow-inner">
          <Briefcase className="h-8 w-8" />
        </div>
        <h4 className="font-bold text-lg text-foreground">No job data available</h4>
        <p className="text-sm text-muted-foreground mt-1">Please add some jobs to see statistics.</p>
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
              {stats.top_categories.slice(0, 3).map((cat) => (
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

  // Default variant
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
              {['day', 'week', 'month', 'year'].map((range) => (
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
                addSuccess('Statistics refreshed successfully!');
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 p-1 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl border border-border/80 w-fit shadow-sm">
          {['overview', 'categories', 'trends'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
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
                      {stats.daily_stats.slice(-14).map((day, i) => {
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
                {stats.top_categories.map((cat) => (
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
                {stats.top_types.map((type) => (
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
                {stats.top_locations.map((loc) => (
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
                {stats.top_companies.map((company) => (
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
              {stats.weekly_stats.map((week) => (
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
                {stats.monthly_stats.length > 0
                  ? Math.round(stats.monthly_stats.reduce((acc, m) => acc + m.jobs, 0) / stats.monthly_stats.length)
                  : 0} jobs / month
              </span>
            </div>
          </Card>
        )}
      </div>
    </Card>
  );
};

export default JobStats;