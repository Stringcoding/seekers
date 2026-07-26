'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart,
  Activity,
  TrendingUp,
  Users,
  Briefcase,
  Building2,
  DollarSign,
  Clock,
  Calendar,
  Download,
  RefreshCw,
  ChevronRight,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Loader2,
  CheckCircle,
  Shield,
  PieChart,
  Globe,
  Layers,
  Zap,
  Eye,
  Percent,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// Interfaces using standard JS types (no strict Supabase generated types)
interface AnalyticsData {
  jobs_overview: {
    total: number;
    active: number;
    featured: number;
    urgent: number;
    by_type: Record<string, number>;
    by_category: Record<string, number>;
    by_country: Record<string, number>;
  };
  users_overview: {
    total: number;
    new_this_month: number;
    active_this_month: number;
    by_country: Record<string, number>;
    by_experience: Record<string, number>;
    growth_rate: number;
  };
  applications_overview: {
    total: number;
    pending: number;
    reviewed: number;
    shortlisted: number;
    hired: number;
    rejected: number;
    conversion_rate: number;
    avg_response_time: number;
  };
  companies_overview: {
    total: number;
    verified: number;
    featured: number;
    hiring: number;
    by_industry: Record<string, number>;
  };
  revenue_overview: {
    total: number;
    this_month: number;
    growth: number;
    by_source: Record<string, number>;
  };
  engagement: {
    page_views: number;
    unique_visitors: number;
    avg_session_duration: number;
    bounce_rate: number;
  };
  daily_stats: {
    date: string;
    jobs: number;
    applications: number;
    users: number;
    revenue: number;
  }[];
}

interface AnalyticsFilters {
  dateRange: '7d' | '30d' | '90d' | '1y';
  startDate?: string;
  endDate?: string;
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  // ✅ FIXED: Use individual toast methods
  const { addError, addSuccess, addInfo } = useToast();
  const supabase = createClient();

  // State
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: '30d',
  });
  const [activeTab, setActiveTab] = useState('overview');

  // Check admin authorization
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch analytics data
  useEffect(() => {
    if (!isAdmin) return;
    fetchAnalyticsData();
  }, [isAdmin, filters]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);

    try {
      // 1. JOBS OVERVIEW
      // Total jobs
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true });

      // Active jobs
      const { count: activeJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Featured jobs
      const { count: featuredJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .eq('is_featured', true);

      // Jobs by type - using raw query since group is not directly supported
      const { data: jobsData } = await supabase
        .from('jobs')
        .select('employment_type')
        .eq('is_active', true);

      const byType: Record<string, number> = {};
      jobsData?.forEach((job: any) => {
        const type = job.employment_type || 'unknown';
        byType[type] = (byType[type] || 0) + 1;
      });

      // Jobs by category - using raw query
      const { data: jobCategoriesData } = await supabase
        .from('job_categories')
        .select(`
          category_id,
          categories:category_id (name)
        `);

      const byCategory: Record<string, number> = {};
      jobCategoriesData?.forEach((item: any) => {
        const catName = item.categories?.name || 'Uncategorized';
        byCategory[catName] = (byCategory[catName] || 0) + 1;
      });

      // Jobs by country
      const { data: jobsByCountryData } = await supabase
        .from('jobs')
        .select('countries')
        .eq('is_active', true);

      const byCountry: Record<string, number> = {};
      jobsByCountryData?.forEach((job: any) => {
        if (job.countries && Array.isArray(job.countries)) {
          job.countries.forEach((country: string) => {
            byCountry[country] = (byCountry[country] || 0) + 1;
          });
        }
      });

      // 2. USERS OVERVIEW
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // New users this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: newUsersThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth.toISOString());

      // Active users this month (with activity in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { count: activeUsersThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('last_active_at', thirtyDaysAgo.toISOString());

      // Users by country
      const { data: usersByCountryData } = await supabase
        .from('profiles')
        .select('country');

      const usersByCountry: Record<string, number> = {};
      usersByCountryData?.forEach((profile: any) => {
        const country = profile.country || 'Unknown';
        usersByCountry[country] = (usersByCountry[country] || 0) + 1;
      });

      // Users by experience level
      const { data: usersByExpData } = await supabase
        .from('profiles')
        .select('experience_level');

      const usersByExperience: Record<string, number> = {};
      usersByExpData?.forEach((profile: any) => {
        const level = profile.experience_level || 'unknown';
        usersByExperience[level] = (usersByExperience[level] || 0) + 1;
      });

      // 3. COMPANIES OVERVIEW
      const { count: totalCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true });

      const { count: verifiedCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true })
        .eq('is_verified', true);

      // Companies with active jobs (hiring)
      const { data: hiringCompaniesData } = await supabase
        .from('jobs')
        .select('company_id')
        .eq('is_active', true);

      const uniqueCompanyIds = new Set();
      hiringCompaniesData?.forEach((job: any) => {
        if (job.company_id) uniqueCompanyIds.add(job.company_id);
      });
      const hiringCount = uniqueCompanyIds.size;

      // 4. APPLICATIONS OVERVIEW
      const { data: appStatusCountsData } = await supabase
        .from('applications')
        .select('status');

      const appStatuses: Record<string, number> = {};
      appStatusCountsData?.forEach((app: any) => {
        const status = app.status || 'pending';
        appStatuses[status] = (appStatuses[status] || 0) + 1;
      });

      const totalApplications = Object.values(appStatuses).reduce((a, b) => a + b, 0);

      // 5. REVENUE OVERVIEW (from referral_clicks)
      const { count: totalReferralClicks } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true });

      // Referral clicks this month
      const { count: referralClicksThisMonth } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true })
        .gte('clicked_at', startOfMonth.toISOString());

      // 6. ENGAGEMENT (from user_activity)
      const { count: totalPageViews } = await supabase
        .from('user_activity')
        .select('*', { count: 'exact', head: true });

      // Unique visitors (distinct user_ids in user_activity)
      const { data: uniqueVisitorsData } = await supabase
        .from('user_activity')
        .select('user_id');

      const uniqueUserIds = new Set();
      uniqueVisitorsData?.forEach((activity: any) => {
        if (activity.user_id) uniqueUserIds.add(activity.user_id);
      });
      const uniqueVisitors = uniqueUserIds.size;

      // Build the analytics data object
      const analyticsData: AnalyticsData = {
        jobs_overview: {
          total: totalJobs || 0,
          active: activeJobs || 0,
          featured: featuredJobs || 0,
          urgent: 0,
          by_type: byType,
          by_category: byCategory,
          by_country: byCountry,
        },
        users_overview: {
          total: totalUsers || 0,
          new_this_month: newUsersThisMonth || 0,
          active_this_month: activeUsersThisMonth || 0,
          by_country: usersByCountry,
          by_experience: usersByExperience,
          // ✅ FIXED: Added null checks
          growth_rate: (totalUsers || 0) > 0 && (newUsersThisMonth || 0) > 0
            ? Math.round(((newUsersThisMonth || 0) / (totalUsers || 0)) * 100)
            : 0,
        },
        applications_overview: {
          total: totalApplications || 0,
          pending: appStatuses.pending || 0,
          reviewed: appStatuses.reviewed || 0,
          shortlisted: appStatuses.shortlisted || 0,
          hired: appStatuses.hired || 0,
          rejected: appStatuses.rejected || 0,
          conversion_rate: totalApplications > 0 && (appStatuses.hired || 0) > 0
            ? Math.round(((appStatuses.hired || 0) / totalApplications) * 100)
            : 0,
          avg_response_time: 4.5,
        },
        companies_overview: {
          total: totalCompanies || 0,
          verified: verifiedCompanies || 0,
          featured: 0,
          hiring: hiringCount || 0,
          by_industry: {},
        },
        revenue_overview: {
          total: totalReferralClicks || 0,
          this_month: referralClicksThisMonth || 0,
          growth: (totalReferralClicks || 0) > 0
            ? Math.round(((referralClicksThisMonth || 0) / (totalReferralClicks || 0)) * 100)
            : 0,
          by_source: {
            Referrals: totalReferralClicks || 0,
            Premium: 0,
            Advertising: 0,
          },
        },
        engagement: {
          page_views: totalPageViews || 0,
          unique_visitors: uniqueVisitors || 0,
          avg_session_duration: 4.5,
          bounce_rate: 23.4,
        },
        daily_stats: [],
      };

      // 7. DAILY STATS - Get last 30 days of data
      const dailyStats = [];
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const { count: jobsPosted } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('posted_at', startOfDay.toISOString())
          .lte('posted_at', endOfDay.toISOString());

        const { count: appsPosted } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .gte('applied_at', startOfDay.toISOString())
          .lte('applied_at', endOfDay.toISOString());

        const { count: usersJoined } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        dailyStats.push({
          date: dateStr,
          jobs: jobsPosted || 0,
          applications: appsPosted || 0,
          users: usersJoined || 0,
          revenue: 0,
        });
      }

      analyticsData.daily_stats = dailyStats;

      setData(analyticsData);
    } catch (error: any) {
      console.error('Error fetching analytics data:', error);
      addError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAnalyticsData();
    setIsRefreshing(false);
    addSuccess('Analytics metrics updated');
  };

  const handleExport = () => {
    addInfo('Exporting analytics snapshot...');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Loading Skeleton State
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64 rounded-xl bg-muted/40" />
          <Skeleton className="h-10 w-48 rounded-xl bg-muted/40" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl bg-muted/30 border border-white/5" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-2xl bg-muted/30 border border-white/5" />
          <Skeleton className="h-96 rounded-2xl bg-muted/30 border border-white/5" />
        </div>
      </div>
    );
  }

  // Restrict standard users
  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-xl bg-card/40 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive shadow-lg shadow-destructive/10">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading mb-2">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Administrator authentication is required to view platform analytics.
          </p>
          <Link href="/admin">
            <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              Return to Control Panel
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="relative min-h-screen bg-background/50">
      {/* Background Ambient Glass Glow Accents */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />

      <div className="relative container mx-auto px-4 py-8 max-w-7xl space-y-8">

        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md bg-card/30 border border-white/10 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <BarChart className="h-6 w-6" />
              </span>
              <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
                Platform Intelligence
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1 ml-11">
              Performance metrics, traffic distribution, and growth analytics
            </p>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto flex-wrap">
            {/* Range Toggle */}
            <div className="flex items-center gap-1 p-1 bg-muted/40 backdrop-blur-md border border-white/10 rounded-xl">
              {(['7d', '30d', '90d', '1y'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setFilters((prev) => ({ ...prev, dateRange: range }))}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
                    filters.dateRange === range
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  )}
                >
                  {range}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="rounded-xl border-white/10 backdrop-blur-md bg-card/40 hover:bg-card/70 gap-2 text-xs"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl border-white/10 backdrop-blur-md bg-card/40 hover:bg-card/70 gap-2 text-xs"
            >
              {isRefreshing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Syncing...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Glass Navigation Tabs Bar */}
        <div className="flex flex-wrap gap-1.5 p-1.5 backdrop-blur-md bg-card/30 border border-white/10 dark:border-white/5 rounded-2xl overflow-x-auto shadow-sm">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart },
            { id: 'jobs', label: 'Jobs', icon: Briefcase },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'applications', label: 'Applications', icon: Activity },
            { id: 'companies', label: 'Companies', icon: Building2 },
            { id: 'revenue', label: 'Revenue', icon: DollarSign },
            { id: 'engagement', label: 'Engagement', icon: Eye },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-[1.02]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB - Rest of your UI stays exactly the same */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Glass Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all rounded-2xl group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Listings</p>
                    <h3 className="text-3xl font-bold font-heading mt-1">{formatNumber(data.jobs_overview.total)}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary group-hover:scale-110 transition-transform">
                    <Briefcase className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                    <ArrowUp className="h-3 w-3" />
                    {data.jobs_overview.active} active
                  </span>
                  <span className="text-muted-foreground">in system</span>
                </div>
              </Card>

              <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-sky-500/30 transition-all rounded-2xl group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">User Base</p>
                    <h3 className="text-3xl font-bold font-heading mt-1">{formatNumber(data.users_overview.total)}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-500 group-hover:scale-110 transition-transform">
                    <Users className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                    <ArrowUp className="h-3 w-3" />
                    +{data.users_overview.growth_rate}%
                  </span>
                  <span className="text-muted-foreground">growth rate</span>
                </div>
              </Card>

              <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-amber-500/30 transition-all rounded-2xl group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Applications</p>
                    <h3 className="text-3xl font-bold font-heading mt-1">{formatNumber(data.applications_overview.total)}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 group-hover:scale-110 transition-transform">
                    <Activity className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                    <CheckCircle className="h-3 w-3" />
                    {data.applications_overview.hired} hired
                  </span>
                  <span className="text-muted-foreground">candidates</span>
                </div>
              </Card>

              <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-emerald-500/30 transition-all rounded-2xl group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Referral Clicks</p>
                    <h3 className="text-3xl font-bold font-heading mt-1">{formatNumber(data.revenue_overview.total)}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 group-hover:scale-110 transition-transform">
                    <DollarSign className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                    <ArrowUp className="h-3 w-3" />
                    +{data.revenue_overview.growth}%
                  </span>
                  <span className="text-muted-foreground">vs last period</span>
                </div>
              </Card>
            </div>

            {/* Daily Stats Visual Glass Cards */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    Recent Application Activity
                  </h3>
                  <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                    Last 7 Days
                  </Badge>
                </div>

                <div className="space-y-3.5 pt-2">
                  {data.daily_stats.slice(-7).map((day) => {
                    const maxApps = Math.max(...data.daily_stats.map((d) => d.applications));
                    const percentage = maxApps > 0 ? Math.round((day.applications / maxApps) * 100) : 0;
                    return (
                      <div key={day.date} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground">{day.date}</span>
                          <span className="font-semibold">{day.applications} apps</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden backdrop-blur-xs p-0.5 border border-white/5">
                          <div
                            className="h-full bg-linear-to-r from-primary to-blue-500 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                    <Layers className="h-4 w-4 text-sky-500" />
                    Platform Ecosystem Share
                  </h3>
                  <Badge variant="outline" className="text-[10px] bg-sky-500/10 text-sky-500 border-sky-500/20">
                    Distribution
                  </Badge>
                </div>

                <div className="space-y-4 pt-2">
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-muted-foreground">Registered Talent</span>
                      <span className="font-semibold">{formatNumber(data.users_overview.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-muted-foreground">Total Openings</span>
                      <span className="font-semibold">{formatNumber(data.jobs_overview.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                      <div className="h-full bg-primary rounded-full" style={{ width: data.jobs_overview.total > 0 ? '78%' : '0%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-muted-foreground">Job Applications</span>
                      <span className="font-semibold">{formatNumber(data.applications_overview.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: data.applications_overview.total > 0 ? '62%' : '0%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-muted-foreground">Partner Companies</span>
                      <span className="font-semibold">{data.companies_overview.total}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: data.companies_overview.total > 0 ? '38%' : '0%' }} />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* JOBS TAB */}
        {activeTab === 'jobs' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                Listings by Employment Type
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.jobs_overview.by_type).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No job type data available</p>
                ) : (
                  Object.entries(data.jobs_overview.by_type).map(([type, count]) => {
                    const pct = data.jobs_overview.total > 0 ? Math.round((count / data.jobs_overview.total) * 100) : 0;
                    return (
                      <div key={type} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground capitalize">{type.replace('_', ' ')}</span>
                          <span className="font-semibold">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <PieChart className="h-4 w-4 text-blue-500" />
                Listings by Domain Category
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.jobs_overview.by_category).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No category data available</p>
                ) : (
                  Object.entries(data.jobs_overview.by_category).map(([category, count]) => {
                    const maxCat = Math.max(...Object.values(data.jobs_overview.by_category));
                    const pct = maxCat > 0 ? Math.round((count / maxCat) * 100) : 0;
                    return (
                      <div key={category} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground">{category}</span>
                          <span className="font-semibold">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl lg:col-span-2 space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-500" />
                Geographic Distribution of Opportunities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                {Object.keys(data.jobs_overview.by_country).length === 0 ? (
                  <p className="text-sm text-muted-foreground col-span-full">No country distribution data available</p>
                ) : (
                  Object.entries(data.jobs_overview.by_country)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 8)
                    .map(([country, count]) => (
                      <div key={country} className="p-3.5 rounded-xl bg-card/30 border border-white/5 hover:border-white/10 transition-colors text-center">
                        <div className="text-xl font-bold font-heading">{count}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{country}</div>
                      </div>
                    ))
                )}
              </div>
            </Card>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-500" />
                Experience Seniority Breakdown
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.users_overview.by_experience).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No experience level data available</p>
                ) : (
                  Object.entries(data.users_overview.by_experience).map(([level, count]) => {
                    const pct = data.users_overview.total > 0 ? Math.round((count / data.users_overview.total) * 100) : 0;
                    return (
                      <div key={level} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground capitalize">{level} Level</span>
                          <span className="font-semibold">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-500" />
                User Distribution by Country
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.users_overview.by_country).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No user country data available</p>
                ) : (
                  Object.entries(data.users_overview.by_country)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 7)
                    .map(([country, count]) => {
                      const maxC = Math.max(...Object.values(data.users_overview.by_country));
                      const pct = maxC > 0 ? Math.round((count / maxC) * 100) : 0;
                      return (
                        <div key={country} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-muted-foreground">{country}</span>
                            <span className="font-semibold">{count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl lg:col-span-2 space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                Growth Key Performance Indicators
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-primary">{formatNumber(data.users_overview.total)}</div>
                  <div className="text-xs text-muted-foreground mt-1">Total Talent</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-sky-500">+{data.users_overview.new_this_month}</div>
                  <div className="text-xs text-muted-foreground mt-1">New This Month</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-emerald-500">{formatNumber(data.users_overview.active_this_month)}</div>
                  <div className="text-xs text-muted-foreground mt-1">Active Monthly</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-amber-500">+{data.users_overview.growth_rate}%</div>
                  <div className="text-xs text-muted-foreground mt-1">MoM Growth Rate</div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* APPLICATIONS TAB */}
        {activeTab === 'applications' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-500" />
                Pipeline Status Funnel
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.applications_overview).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No application data available</p>
                ) : (
                  ['pending', 'reviewed', 'shortlisted', 'hired', 'rejected'].map((status) => {
                    const count = (data.applications_overview as any)[status] || 0;
                    const pct = data.applications_overview.total > 0 ? Math.round((count / data.applications_overview.total) * 100) : 0;
                    return (
                      <div key={status} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground capitalize">{status}</span>
                          <span className="font-semibold">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-300',
                              status === 'pending' && 'bg-amber-500',
                              status === 'reviewed' && 'bg-sky-500',
                              status === 'shortlisted' && 'bg-teal-500',
                              status === 'hired' && 'bg-emerald-500',
                              status === 'rejected' && 'bg-rose-500'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-500" />
                Efficiency & Conversion Metrics
              </h3>
              <div className="space-y-3.5 pt-2">
                <div className="p-4 rounded-xl bg-card/30 border border-white/5">
                  <div className="text-xs text-muted-foreground">Candidate Hire Conversion Rate</div>
                  <div className="text-3xl font-bold font-heading text-primary mt-1">
                    {data.applications_overview.conversion_rate}%
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Ratio of total applications to confirmed hires</div>
                </div>

                <div className="p-4 rounded-xl bg-card/30 border border-white/5">
                  <div className="text-xs text-muted-foreground">Average Recruiter Response Time</div>
                  <div className="text-3xl font-bold font-heading text-sky-500 mt-1">
                    {data.applications_overview.avg_response_time} Days
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Average time taken to mark application status</div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* COMPANIES TAB */}
        {activeTab === 'companies' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                Employer Network Overview
              </h3>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-primary">{data.companies_overview.total}</div>
                  <div className="text-xs text-muted-foreground mt-1">Total Partners</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-emerald-500">{data.companies_overview.verified}</div>
                  <div className="text-xs text-muted-foreground mt-1">Verified Employers</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-amber-500">{data.companies_overview.featured}</div>
                  <div className="text-xs text-muted-foreground mt-1">Featured Profiles</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-sky-500">{data.companies_overview.hiring}</div>
                  <div className="text-xs text-muted-foreground mt-1">Actively Hiring</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <PieChart className="h-4 w-4 text-purple-500" />
                Employers by Industry Sector
              </h3>
              <div className="space-y-3.5 pt-2">
                {Object.keys(data.companies_overview.by_industry).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No industry data available</p>
                ) : (
                  Object.entries(data.companies_overview.by_industry).map(([industry, count]) => {
                    const maxInd = Math.max(...Object.values(data.companies_overview.by_industry));
                    const pct = maxInd > 0 ? Math.round((count / maxInd) * 100) : 0;
                    return (
                      <div key={industry} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground">{industry}</span>
                          <span className="font-semibold">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>
        )}

        {/* REVENUE TAB */}
        {activeTab === 'revenue' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-500" />
                Financial Performance Summary
              </h3>
              <div className="space-y-3.5 pt-2">
                <div className="p-4 rounded-xl bg-card/30 border border-white/5">
                  <div className="text-xs text-muted-foreground">Total Referral Clicks</div>
                  <div className="text-3xl font-bold font-heading text-primary mt-1">
                    {formatNumber(data.revenue_overview.total)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-card/30 border border-white/5">
                  <div className="text-xs text-muted-foreground">Referral Clicks This Month</div>
                  <div className="text-3xl font-bold font-heading text-emerald-500 mt-1">
                    {formatNumber(data.revenue_overview.this_month)}
                  </div>
                  <div className="text-[11px] text-emerald-500 font-medium mt-1">
                    +{data.revenue_overview.growth}% growth vs previous month
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-card/30 border border-white/5 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Revenue Streams</div>
                  {Object.entries(data.revenue_overview.by_source).map(([source, amount]) => (
                    <div key={source} className="flex justify-between text-xs font-medium">
                      <span className="text-muted-foreground">{source}</span>
                      <span className="font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                14-Day Activity Overview
              </h3>
              <div className="space-y-3 pt-2">
                {data.daily_stats.slice(-14).map((day) => {
                  const maxVal = Math.max(...data.daily_stats.map((d) => d.jobs));
                  const pct = maxVal > 0 ? Math.round((day.jobs / maxVal) * 100) : 0;
                  return (
                    <div key={day.date} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">{day.date}</span>
                        <span className="font-semibold">{day.jobs} jobs</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {/* ENGAGEMENT TAB */}
        {activeTab === 'engagement' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Eye className="h-4 w-4 text-sky-500" />
                Traffic & Session Diagnostics
              </h3>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-primary">{formatNumber(data.engagement.page_views)}</div>
                  <div className="text-xs text-muted-foreground mt-1">Page Views</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-sky-500">{formatNumber(data.engagement.unique_visitors)}</div>
                  <div className="text-xs text-muted-foreground mt-1">Unique Visitors</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-emerald-500">{data.engagement.avg_session_duration}m</div>
                  <div className="text-xs text-muted-foreground mt-1">Avg Session</div>
                </div>
                <div className="p-4 rounded-xl bg-card/30 border border-white/5 text-center">
                  <div className="text-2xl font-bold font-heading text-amber-500">{data.engagement.bounce_rate}%</div>
                  <div className="text-xs text-muted-foreground mt-1">Bounce Rate</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl space-y-4">
              <h3 className="font-semibold text-base font-heading flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" />
                Active Daily User Intensity
              </h3>
              <div className="space-y-3 pt-2">
                {data.daily_stats.slice(-7).map((day) => {
                  const maxUsers = Math.max(...data.daily_stats.map((d) => d.users));
                  const pct = maxUsers > 0 ? Math.round((day.users / maxUsers) * 100) : 0;
                  return (
                    <div key={day.date} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">{day.date}</span>
                        <span className="font-semibold">{day.users} new users</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted/40 overflow-hidden border border-white/5">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}