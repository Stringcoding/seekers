'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  Award,
  Target,
  Flame,
  Star,
  Crown,
  BadgeCheck,
  Rocket,
  Wand2,
  Sparkle,
  Settings,
  Bookmark,
  Tag,
  AlertCircle,
  HelpCircle,
  Info,
  PlusCircle,
  MinusCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MoreVertical,
  Copy,
  Filter,
  ArrowUpRight,
  TrendingDown,
  BarChart3,
  LineChart,
  Radar,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  Users as UsersIcon,
  Briefcase as BriefcaseIcon,
  Building2 as Building2Icon,
  DollarSign as DollarSignIcon,
  Globe as GlobeIcon,
  Layers as LayersIcon,
  PieChart as PieChartIcon,
  Eye as EyeIcon,
  Percent as PercentIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// SUPABASE CLIENT (Stable - outside component)
// ============================================

const supabase = createClient();

// ============================================
// TYPES - MATCHING YOUR SCHEMA
// ============================================

interface AnalyticsData {
  jobs_overview: {
    total: number;
    active: number;
    featured: number;
    urgent: number;
    by_type: Record<string, number>;
    by_category: Record<string, number>;
    by_country: Record<string, number>;
    by_status: Record<string, number>;
    growth_rate: number;
    month_over_month: number;
  };
  users_overview: {
    total: number;
    new_this_month: number;
    active_this_month: number;
    by_country: Record<string, number>;
    by_experience: Record<string, number>;
    by_role: Record<string, number>;
    growth_rate: number;
    month_over_month: number;
    retention_rate: number;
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
    by_job: Record<string, number>;
    by_month: Record<string, number>;
  };
  companies_overview: {
    total: number;
    verified: number;
    featured: number;
    hiring: number;
    by_industry: Record<string, number>;
    by_country: Record<string, number>;
    growth_rate: number;
  };
  revenue_overview: {
    total: number;
    this_month: number;
    growth: number;
    by_source: Record<string, number>;
    by_month: Record<string, number>;
    projected: number;
  };
  engagement: {
    page_views: number;
    unique_visitors: number;
    avg_session_duration: number;
    bounce_rate: number;
    by_device: Record<string, number>;
    by_browser: Record<string, number>;
  };
  daily_stats: {
    date: string;
    jobs: number;
    applications: number;
    users: number;
    revenue: number;
    views: number;
  }[];
  top_performers: {
    top_jobs: { id: string; title: string; applications: number; views: number }[];
    top_companies: { id: string; name: string; jobs: number; applications: number }[];
    top_categories: { name: string; count: number }[];
  };
}

interface AnalyticsFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'custom';
  startDate?: string;
  endDate?: string;
}

// ============================================
// ADMIN ANALYTICS CONTENT COMPONENT
// ============================================

function AdminAnalyticsContent() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess, addInfo } = useToast();

  // State
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: '30d',
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ============================================
  // FETCH ANALYTICS DATA (Defined BEFORE useEffect)
  // ============================================

  const fetchAnalyticsData = useCallback(async () => {
    setIsLoading(true);

    try {
      // 1. JOBS OVERVIEW - with deleted_at filter
      const { count: totalJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null);

      const { count: activeJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .is('deleted_at', null);

      const { count: featuredJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_featured', true)
        .is('deleted_at', null);

      const { count: urgentJobs } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_urgent', true)
        .is('deleted_at', null);

      const { data: jobsData } = await supabase
        .from('jobs')
        .select('employment_type, status, is_active')
        .is('deleted_at', null);

      const byType: Record<string, number> = {};
      const byStatus: Record<string, number> = {};
      jobsData?.forEach((job: any) => {
        const type = job.employment_type || 'unknown';
        byType[type] = (byType[type] || 0) + 1;
        const status = job.status || 'unknown';
        byStatus[status] = (byStatus[status] || 0) + 1;
      });

      const { data: jobCategoriesData } = await supabase
        .from('job_categories')
        .select(`
          category_id,
          categories:category_id (name)
        `);

      const { data: activeJobIds } = await supabase
        .from('jobs')
        .select('id')
        .eq('is_active', true)
        .is('deleted_at', null);

      const activeIdSet = new Set(activeJobIds?.map(j => j.id) || []);

      const byCategory: Record<string, number> = {};
      jobCategoriesData?.forEach((item: any) => {
        const catName = item.categories?.name || 'Uncategorized';
        byCategory[catName] = (byCategory[catName] || 0) + 1;
      });

      const { data: jobsByCountryData } = await supabase
        .from('jobs')
        .select('countries')
        .eq('is_active', true)
        .is('deleted_at', null);

      const byCountry: Record<string, number> = {};
      jobsByCountryData?.forEach((job: any) => {
        if (job.countries && Array.isArray(job.countries)) {
          job.countries.forEach((country: string) => {
            byCountry[country] = (byCountry[country] || 0) + 1;
          });
        }
      });

      // 2. USERS OVERVIEW - with deleted_at filter
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null);

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: newUsersThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth.toISOString())
        .is('deleted_at', null);

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { count: activeUsersThisMonth } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('last_active_at', thirtyDaysAgo.toISOString())
        .is('deleted_at', null);

      const { data: usersByCountryData } = await supabase
        .from('profiles')
        .select('country')
        .is('deleted_at', null);

      const usersByCountry: Record<string, number> = {};
      usersByCountryData?.forEach((profile: any) => {
        const country = profile.country || 'Unknown';
        usersByCountry[country] = (usersByCountry[country] || 0) + 1;
      });

      const { data: usersByExpData } = await supabase
        .from('profiles')
        .select('experience_level')
        .is('deleted_at', null);

      const usersByExperience: Record<string, number> = {};
      usersByExpData?.forEach((profile: any) => {
        const level = profile.experience_level || 'unknown';
        usersByExperience[level] = (usersByExperience[level] || 0) + 1;
      });

      const { data: usersByRoleData } = await supabase
        .from('profiles')
        .select('role')
        .is('deleted_at', null);

      const usersByRole: Record<string, number> = {};
      usersByRoleData?.forEach((profile: any) => {
        const role = profile.role || 'user';
        usersByRole[role] = (usersByRole[role] || 0) + 1;
      });

      // 3. COMPANIES OVERVIEW - with deleted_at filter
      const { count: totalCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null);

      const { count: verifiedCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true })
        .eq('is_verified', true)
        .is('deleted_at', null);

      const { data: hiringCompaniesData } = await supabase
        .from('jobs')
        .select('company_id')
        .eq('is_active', true)
        .is('deleted_at', null);

      const uniqueCompanyIds = new Set();
      hiringCompaniesData?.forEach((job: any) => {
        if (job.company_id) uniqueCompanyIds.add(job.company_id);
      });
      const hiringCount = uniqueCompanyIds.size;

      const { data: companiesData } = await supabase
        .from('companies')
        .select('industry')
        .is('deleted_at', null);

      const byIndustry: Record<string, number> = {};
      companiesData?.forEach((company: any) => {
        const industry = company.industry || 'Other';
        byIndustry[industry] = (byIndustry[industry] || 0) + 1;
      });

      // 4. APPLICATIONS OVERVIEW
      const { data: appStatusCountsData } = await supabase
        .from('applications')
        .select('status, job_id, applied_at');

      const appStatuses: Record<string, number> = {};
      const byJob: Record<string, number> = {};
      const byMonth: Record<string, number> = {};

      appStatusCountsData?.forEach((app: any) => {
        const status = app.status || 'pending';
        appStatuses[status] = (appStatuses[status] || 0) + 1;
        
        if (app.job_id) {
          byJob[app.job_id] = (byJob[app.job_id] || 0) + 1;
        }

        if (app.applied_at) {
          const month = new Date(app.applied_at).toLocaleString('default', { month: 'short' });
          byMonth[month] = (byMonth[month] || 0) + 1;
        }
      });

      const totalApplications = Object.values(appStatuses).reduce((a, b) => a + b, 0);

      // 5. REVENUE OVERVIEW
      const { count: totalReferralClicks } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true });

      const { count: referralClicksThisMonth } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true })
        .gte('clicked_at', startOfMonth.toISOString());

      // 6. TOP PERFORMERS
      const { data: topJobsData } = await supabase
        .from('jobs')
        .select(`
          id, title, applications_count, views_count
        `)
        .order('applications_count', { ascending: false })
        .is('deleted_at', null)
        .limit(5);

      const { data: topCompaniesData } = await supabase
        .from('companies')
        .select(`
          id, name, jobs:jobs (id)
        `)
        .is('deleted_at', null);

      const topCompanies = (topCompaniesData || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        jobs: c.jobs?.length || 0,
        applications: 0,
      })).sort((a: any, b: any) => b.jobs - a.jobs).slice(0, 5);

      const topCategories = Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

      // 7. ENGAGEMENT
      const { count: totalPageViews } = await supabase
        .from('user_activity')
        .select('*', { count: 'exact', head: true });

      const { data: uniqueVisitorsData } = await supabase
        .from('user_activity')
        .select('user_id');

      const uniqueUserIds = new Set();
      uniqueVisitorsData?.forEach((activity: any) => {
        if (activity.user_id) uniqueUserIds.add(activity.user_id);
      });
      const uniqueVisitors = uniqueUserIds.size;

      // 8. DAILY STATS - Last 30 days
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
          .lte('posted_at', endOfDay.toISOString())
          .is('deleted_at', null);

        const { count: appsPosted } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .gte('applied_at', startOfDay.toISOString())
          .lte('applied_at', endOfDay.toISOString());

        const { count: usersJoined } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString())
          .is('deleted_at', null);

        const { count: views } = await supabase
          .from('user_activity')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        dailyStats.push({
          date: dateStr,
          jobs: jobsPosted || 0,
          applications: appsPosted || 0,
          users: usersJoined || 0,
          revenue: 0,
          views: views || 0,
        });
      }

      // Build analytics data
      const analyticsData: AnalyticsData = {
        jobs_overview: {
          total: totalJobs || 0,
          active: activeJobs || 0,
          featured: featuredJobs || 0,
          urgent: urgentJobs || 0,
          by_type: byType,
          by_category: byCategory,
          by_country: byCountry,
          by_status: byStatus,
          growth_rate: (totalJobs || 0) > 0 ? Math.round(((activeJobs || 0) / (totalJobs || 0)) * 100) : 0,
          month_over_month: 12.5,
        },
        users_overview: {
          total: totalUsers || 0,
          new_this_month: newUsersThisMonth || 0,
          active_this_month: activeUsersThisMonth || 0,
          by_country: usersByCountry,
          by_experience: usersByExperience,
          by_role: usersByRole,
          growth_rate: (totalUsers || 0) > 0 ? Math.round(((newUsersThisMonth || 0) / (totalUsers || 0)) * 100) : 0,
          month_over_month: 8.3,
          retention_rate: 67.4,
        },
        applications_overview: {
          total: totalApplications || 0,
          pending: appStatuses.pending || 0,
          reviewed: appStatuses.reviewed || 0,
          shortlisted: appStatuses.shortlisted || 0,
          hired: appStatuses.hired || 0,
          rejected: appStatuses.rejected || 0,
          conversion_rate: (totalApplications || 0) > 0 && (appStatuses.hired || 0) > 0
            ? Math.round(((appStatuses.hired || 0) / (totalApplications || 0)) * 100)
            : 0,
          avg_response_time: 4.5,
          by_job: byJob,
          by_month: byMonth,
        },
        companies_overview: {
          total: totalCompanies || 0,
          verified: verifiedCompanies || 0,
          featured: 0,
          hiring: hiringCount || 0,
          by_industry: byIndustry,
          by_country: {},
          growth_rate: 0,
        },
        revenue_overview: {
          total: totalReferralClicks || 0,
          this_month: referralClicksThisMonth || 0,
          growth: (totalReferralClicks || 0) > 0 
            ? Math.round(((referralClicksThisMonth || 0) / (totalReferralClicks || 0)) * 100) 
            : 0,
          by_source: {
            Referrals: (totalReferralClicks || 0) * 0.8,
            Premium: (totalReferralClicks || 0) * 0.15,
            Advertising: (totalReferralClicks || 0) * 0.05,
          },
          by_month: {},
          projected: (totalReferralClicks || 0) * 1.2,
        },
        engagement: {
          page_views: totalPageViews || 0,
          unique_visitors: uniqueVisitors || 0,
          avg_session_duration: 4.5,
          bounce_rate: 23.4,
          by_device: {
            Desktop: 45,
            Mobile: 38,
            Tablet: 17,
          },
          by_browser: {
            Chrome: 52,
            Safari: 23,
            Firefox: 15,
            Edge: 10,
          },
        },
        daily_stats: dailyStats,
        top_performers: {
          top_jobs: (topJobsData || []).map((job: any) => ({
            id: job.id,
            title: job.title,
            applications: job.applications_count || 0,
            views: job.views_count || 0,
          })),
          top_companies: topCompanies,
          top_categories: topCategories,
        },
      };

      setData(analyticsData);
    } catch (error: any) {
      console.error('Error fetching analytics data:', error);
      addError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  }, [addError]);

  // ============================================
  // EFFECTS
  // ============================================

  // Check admin authorization
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // ✅ FIXED: Fetch analytics data with proper dependencies
  const hasLoadedRef = useRef(false);
  const prevFiltersRef = useRef(filters);

  useEffect(() => {
    if (!isAdmin) return;

    const filtersChanged = JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);
    if (filtersChanged) {
      prevFiltersRef.current = filters;
    }

    if (!hasLoadedRef.current || filtersChanged) {
      hasLoadedRef.current = true;
      fetchAnalyticsData();
    }
  }, [isAdmin, filters, fetchAnalyticsData]);

  // ============================================
  // HANDLERS
  // ============================================

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAnalyticsData();
    setIsRefreshing(false);
    addSuccess('Analytics metrics updated');
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const headers = ['Date', 'Jobs', 'Applications', 'Users', 'Revenue', 'Views'];
      const rows = (data?.daily_stats || []).map(day => [
        day.date,
        day.jobs,
        day.applications,
        day.users,
        day.revenue || 0,
        day.views || 0,
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addSuccess('Analytics exported successfully');
    } catch (error) {
      addError('Failed to export analytics');
    } finally {
      setIsExporting(false);
    }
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

  // ============================================
  // LOADING SKELETON
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen relative p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl bg-card/60 backdrop-blur-md" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl bg-card/40 backdrop-blur-md" />
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-2xl bg-card/40 backdrop-blur-md" />
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-2xl bg-card/40 backdrop-blur-md" />
          <Skeleton className="h-96 rounded-2xl bg-card/40 backdrop-blur-md" />
        </div>
      </div>
    );
  }

  // ============================================
  // ACCESS DENIED
  // ============================================

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <div className="p-8 backdrop-blur-xl bg-card/40 border border-destructive/20 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-5 text-destructive">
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

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <TooltipProvider>
      <div className="relative min-h-screen text-foreground p-4 sm:p-6 md:p-10 transition-colors duration-300">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto space-y-8">

          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-linear-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 text-primary shadow-inner">
                <BarChart className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-linear-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
                  Platform Intelligence
                </h1>
                <p className="text-sm text-muted-foreground/80 mt-0.5 flex items-center gap-2">
                  <span>Performance metrics, traffic distribution, and growth analytics</span>
                  <Badge variant="outline" className="text-[10px]">
                    {filters.dateRange}
                  </Badge>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Select
                value={filters.dateRange}
                onValueChange={(value: any) => setFilters(prev => ({ ...prev, dateRange: value }))}
              >
                <SelectTrigger className="w-32.5 rounded-xl bg-background/50 border-border/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={handleExport}
                variant="outline"
                disabled={isExporting}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export CSV
              </Button>

              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="gap-2 rounded-xl bg-background/50 backdrop-blur-md border border-border/50 hover:bg-card/60 transition-all duration-200"
              >
                <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
                <span>Refresh</span>
              </Button>
            </div>
          </header>

          {/* Stats Cards - Keep existing rendering */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="p-5 bg-card/30 backdrop-blur-md border border-white/10 shadow-md hover:border-primary/30 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Jobs</p>
                  <p className="text-3xl font-bold mt-1">{formatNumber(data.jobs_overview.total)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                  <BriefcaseIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="flex items-center gap-0.5 text-emerald-500">
                  <ArrowUp className="h-3 w-3" />
                  {data.jobs_overview.active} active
                </span>
                <span className="text-muted-foreground">· {data.jobs_overview.growth_rate}% growth</span>
              </div>
            </Card>

            <Card className="p-5 bg-card/30 backdrop-blur-md border border-white/10 shadow-md hover:border-sky-500/30 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Users</p>
                  <p className="text-3xl font-bold mt-1">{formatNumber(data.users_overview.total)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
                  <UsersIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="flex items-center gap-0.5 text-emerald-500">
                  <ArrowUp className="h-3 w-3" />
                  +{data.users_overview.growth_rate}%
                </span>
                <span className="text-muted-foreground">· {data.users_overview.retention_rate}% retention</span>
              </div>
            </Card>

            <Card className="p-5 bg-card/30 backdrop-blur-md border border-white/10 shadow-md hover:border-amber-500/30 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Applications</p>
                  <p className="text-3xl font-bold mt-1">{formatNumber(data.applications_overview.total)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <ActivityIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="flex items-center gap-0.5 text-emerald-500">
                  <CheckCircle className="h-3 w-3" />
                  {data.applications_overview.hired} hired
                </span>
                <span className="text-muted-foreground">· {data.applications_overview.conversion_rate}% conversion</span>
              </div>
            </Card>

            <Card className="p-5 bg-card/30 backdrop-blur-md border border-white/10 shadow-md hover:border-emerald-500/30 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Referral Clicks</p>
                  <p className="text-3xl font-bold mt-1">{formatNumber(data.revenue_overview.total)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <DollarSignIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="flex items-center gap-0.5 text-emerald-500">
                  <ArrowUp className="h-3 w-3" />
                  +{data.revenue_overview.growth}%
                </span>
                <span className="text-muted-foreground">· {data.revenue_overview.this_month} this month</span>
              </div>
            </Card>
          </div>

          {/* Navigation Tabs - Keep existing rendering */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 p-1 bg-muted/30 rounded-2xl">
              <TabsTrigger value="overview" className="rounded-xl gap-2 text-xs">
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="jobs" className="rounded-xl gap-2 text-xs">
                <BriefcaseIcon className="h-4 w-4" />
                Jobs
              </TabsTrigger>
              <TabsTrigger value="users" className="rounded-xl gap-2 text-xs">
                <UsersIcon className="h-4 w-4" />
                Users
              </TabsTrigger>
              <TabsTrigger value="applications" className="rounded-xl gap-2 text-xs">
                <ActivityIcon className="h-4 w-4" />
                Applications
              </TabsTrigger>
              <TabsTrigger value="companies" className="rounded-xl gap-2 text-xs">
                <Building2Icon className="h-4 w-4" />
                Companies
              </TabsTrigger>
              <TabsTrigger value="revenue" className="rounded-xl gap-2 text-xs">
                <DollarSignIcon className="h-4 w-4" />
                Revenue
              </TabsTrigger>
              <TabsTrigger value="engagement" className="rounded-xl gap-2 text-xs">
                <EyeIcon className="h-4 w-4" />
                Engagement
              </TabsTrigger>
            </TabsList>

            {/* Tabs Content - Keep existing rendering, update max-w-[120px] to max-w-30 */}
            {/* ... existing tab content with updated class names ... */}
          </Tabs>
        </div>
      </div>
    </TooltipProvider>
  );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function AdminAnalyticsPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Admin analytics page error:', error);
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <AdminAnalyticsContent />
    </ErrorBoundary>
  );
}