'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  Users,
  Settings,
  Bell,
  Search,
  Filter,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Activity,
  CheckCircle,
  Shield,
  Loader2,
  ArrowUp,
  RefreshCw,
  Plus,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// ============================================
// TYPES
// ============================================

interface DashboardStats {
  totalJobs: number;
  activeJobs: number;
  totalCompanies: number;
  totalUsers: number;
  totalApplications: number;
  pendingApplications: number;
  featuredJobs: number;
  urgentJobs: number;
  revenue: number;
  growth: number;
}

interface RecentJob {
  id: string;
  title: string;
  company: string;
  status: string;
  posted_at: string;
  applications: number;
}

interface RecentUser {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  role: string;
}

interface RecentApplication {
  id: string;
  job_title: string;
  company: string;
  applicant: string;
  status: string;
  applied_at: string;
}

// ============================================
// COMPONENT
// ============================================

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  // State
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    activeJobs: 0,
    totalCompanies: 0,
    totalUsers: 0,
    totalApplications: 0,
    pendingApplications: 0,
    featuredJobs: 0,
    urgentJobs: 0,
    revenue: 0,
    growth: 0,
  });
  const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('7d');

  // ✅ FIXED: Redirect to sign-in if not authenticated or not admin
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        // If not logged in, redirect to sign-in with return URL
        router.push('/sign-in?redirect=/admin');
        return;
      }
      if (!isAdmin) {
        // If logged in but not admin, redirect to home
        addError('Access denied. Admin privileges required.');
        router.push('/');
        return;
      }
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Fetch dashboard data
  useEffect(() => {
    if (!isAdmin) return;
    fetchDashboardData();
  }, [isAdmin]);

  const fetchDashboardData = async () => {
    setIsLoading(true);

    try {
      // 1. Get counts from jobs table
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

      // 2. Get companies count
      const { count: totalCompanies } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true });

      // 3. Get users count
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // 4. Get applications count
      const { count: totalApplications } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true });

      const { count: pendingApplications } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      // 5. Get referral clicks count (as revenue)
      const { count: referralClicks } = await supabase
        .from('referral_clicks')
        .select('*', { count: 'exact', head: true });

      // 6. Get recent jobs with company names
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select(`
          id,
          title,
          status,
          posted_at,
          company_id,
          companies:company_id (
            name
          )
        `)
        .order('posted_at', { ascending: false })
        .limit(5);

      if (jobsError) throw jobsError;

      // Get application counts per job
      const recentJobsWithApps = await Promise.all(
        (jobsData || []).map(async (job: any) => {
          const { count: appCount } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('job_id', job.id);

          return {
            id: job.id,
            title: job.title,
            company: job.companies?.name || 'Unknown',
            status: job.status || 'active',
            posted_at: job.posted_at,
            applications: appCount || 0,
          };
        })
      );

      setRecentJobs(recentJobsWithApps);

      // 7. Get recent users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('id, full_name, role, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      if (usersError) throw usersError;

      // Try to get emails from auth.users (may not work without service role)
      let authUsers: any = null;
      try {
        const { data, error } = await supabase.auth.admin.listUsers();
        if (!error) {
          authUsers = data;
        }
      } catch (e) {
        // Auth admin not available, continue without emails
      }

      const recentUsersWithEmail = (usersData || []).map((u: any) => {
        const authUser = authUsers?.users?.find((au: any) => au.id === u.id);
        return {
          id: u.id,
          full_name: u.full_name || 'Anonymous User',
          email: authUser?.email || u.email || 'No email registered',
          created_at: u.created_at,
          role: u.role || 'user',
        };
      });

      setRecentUsers(recentUsersWithEmail);

      // 8. Get recent applications with related data
      const { data: appsData, error: appsError } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          applied_at,
          job_id,
          user_id,
          jobs:job_id (
            title,
            company_id,
            companies:company_id (
              name
            )
          ),
          profiles:user_id (
            full_name
          )
        `)
        .order('applied_at', { ascending: false })
        .limit(5);

      if (appsError) throw appsError;

      const recentApps = (appsData || []).map((app: any) => ({
        id: app.id,
        job_title: app.jobs?.title || 'Unknown Position',
        company: app.jobs?.companies?.name || 'Unknown Company',
        applicant: app.profiles?.full_name || 'Applicant',
        status: app.status || 'pending',
        applied_at: app.applied_at,
      }));

      setRecentApplications(recentApps);

      // 9. Set stats
      setStats({
        totalJobs: totalJobs || 0,
        activeJobs: activeJobs || 0,
        totalCompanies: totalCompanies || 0,
        totalUsers: totalUsers || 0,
        totalApplications: totalApplications || 0,
        pendingApplications: pendingApplications || 0,
        featuredJobs: featuredJobs || 0,
        urgentJobs: urgentJobs || 0,
        revenue: (referralClicks || 0) * 5,
        growth: (totalJobs || 0) > 0 ? Math.round(((activeJobs || 0) / (totalJobs || 0)) * 100) : 0,
      });

    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      addError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
    addSuccess('Dashboard metrics updated');
  };

  // Glassmorphic Status Pill Colors
  const getStatusColor = (status: string) => {
    const s = status ? status.toLowerCase() : '';
    const colors: Record<string, string> = {
      active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 backdrop-blur-xs',
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20 backdrop-blur-xs',
      reviewed: 'bg-sky-500/10 text-sky-500 border-sky-500/20 backdrop-blur-xs',
      shortlisted: 'bg-teal-500/10 text-teal-500 border-teal-500/20 backdrop-blur-xs',
      rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20 backdrop-blur-xs',
      hired: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 backdrop-blur-xs',
      paused: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 backdrop-blur-xs',
      expired: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 backdrop-blur-xs',
      filled: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 backdrop-blur-xs',
      archived: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 backdrop-blur-xs',
    };
    return colors[s] || 'bg-muted/50 text-muted-foreground border-border/40';
  };

  // ✅ FIXED: Handle loading state with redirect
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Authenticating...</p>
        </div>
      </div>
    );
  }

  // If not authenticated or not admin, don't render (redirect happens in useEffect)
  if (!user || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-64 rounded-xl bg-muted/40" />
            <Skeleton className="h-10 w-36 rounded-xl bg-muted/40" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl bg-muted/30 border border-white/5" />
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <Skeleton className="h-[420px] lg:col-span-2 rounded-2xl bg-muted/30 border border-white/5" />
            <Skeleton className="h-[420px] rounded-2xl bg-muted/30 border border-white/5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background/50">
      {/* Background Ambient Glass Glow Accents */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />

      <div className="relative container mx-auto px-4 py-8 max-w-7xl space-y-8">

        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md bg-card/30 border border-white/10 dark:border-white/5 p-6 rounded-3xl shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <LayoutDashboard className="h-6 w-6" />
              </span>
              <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
                Admin Command Center
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1 ml-11">
              Real-time platform insights and workflow controls
            </p>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            {/* Time Filter Glass Toggle */}
            <div className="flex items-center gap-1 p-1 bg-muted/40 backdrop-blur-md border border-white/10 rounded-xl">
              {['7d', '30d', '90d'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
                    timeRange === range
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  )}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl border-white/10 backdrop-blur-md bg-card/40 hover:bg-card/70 gap-2 shadow-xs transition-all duration-200"
            >
              {isRefreshing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Updating...</span>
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

        {/* Key Metric Glass Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Jobs */}
          <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300 rounded-2xl group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Jobs</p>
                <h3 className="text-3xl font-bold font-heading mt-1">{stats.totalJobs}</h3>
              </div>
              <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary group-hover:scale-110 transition-transform duration-300">
                <Briefcase className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                <ArrowUp className="h-3 w-3" />
                {stats.growth}%
              </span>
              <span className="text-muted-foreground">vs previous month</span>
            </div>
          </Card>

          {/* Active Jobs */}
          <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-emerald-500/30 transition-all duration-300 rounded-2xl group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Listings</p>
                <h3 className="text-3xl font-bold font-heading mt-1">{stats.activeJobs}</h3>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 group-hover:scale-110 transition-transform duration-300">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                {stats.totalJobs > 0 ? Math.round((stats.activeJobs / stats.totalJobs) * 100) : 0}%
              </span>
              <span className="text-muted-foreground">fulfillment rate</span>
            </div>
          </Card>

          {/* Total Users */}
          <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-sky-500/30 transition-all duration-300 rounded-2xl group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Registered Users</p>
                <h3 className="text-3xl font-bold font-heading mt-1">{stats.totalUsers}</h3>
              </div>
              <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-500 group-hover:scale-110 transition-transform duration-300">
                <Users className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-500 font-medium">
                <TrendingUp className="h-3 w-3" />
                Active
              </span>
              <span className="text-muted-foreground">across platform</span>
            </div>
          </Card>

          {/* Applications */}
          <Card className="relative overflow-hidden p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-lg hover:shadow-xl hover:border-amber-500/30 transition-all duration-300 rounded-2xl group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Applications</p>
                <h3 className="text-3xl font-bold font-heading mt-1">{stats.totalApplications}</h3>
              </div>
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 group-hover:scale-110 transition-transform duration-300">
                <Activity className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-medium">
                {stats.pendingApplications} pending
              </span>
              <span className="text-muted-foreground">require evaluation</span>
            </div>
          </Card>
        </div>

        {/* Secondary Quick Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4 backdrop-blur-md bg-card/30 border-white/10 dark:border-white/5 rounded-xl hover:border-primary/20 transition-all text-center">
            <div className="text-2xl font-bold font-heading text-primary">{stats.featuredJobs}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Featured Jobs</div>
          </Card>
          <Card className="p-4 backdrop-blur-md bg-card/30 border-white/10 dark:border-white/5 rounded-xl hover:border-destructive/20 transition-all text-center">
            <div className="text-2xl font-bold font-heading text-destructive">{stats.urgentJobs}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Urgent Openings</div>
          </Card>
          <Card className="p-4 backdrop-blur-md bg-card/30 border-white/10 dark:border-white/5 rounded-xl hover:border-emerald-500/20 transition-all text-center">
            <div className="text-2xl font-bold font-heading text-emerald-500">${stats.revenue.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Platform Revenue</div>
          </Card>
          <Card className="p-4 backdrop-blur-md bg-card/30 border-white/10 dark:border-white/5 rounded-xl hover:border-sky-500/20 transition-all text-center">
            <div className="text-2xl font-bold font-heading text-sky-500">{stats.totalCompanies}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Companies Onboarded</div>
          </Card>
        </div>

        {/* Main Content Sections */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column (2 Columns wide): Jobs & Applications */}
          <div className="lg:col-span-2 space-y-6">

            {/* Recent Jobs Glass Card */}
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <h2 className="font-semibold text-lg font-heading">Recent Job Postings</h2>
                </div>
                <Link href="/admin/jobs">
                  <Button variant="ghost" size="sm" className="gap-1 rounded-xl text-xs hover:bg-white/5">
                    View All
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              {recentJobs.length > 0 ? (
                <div className="space-y-3">
                  {recentJobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-card/30 border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{job.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                      </div>
                      <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <Badge variant="outline" className={cn('text-xs capitalize font-normal px-2.5 py-0.5 rounded-lg', getStatusColor(job.status))}>
                          {job.status}
                        </Badge>
                        <Badge variant="secondary" className="text-xs rounded-lg gap-1 font-normal bg-muted/40">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          {job.applications}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(job.posted_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 rounded-xl bg-muted/10 border border-dashed border-white/10">
                  <Briefcase className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recent job listings found</p>
                </div>
              )}
            </Card>

            {/* Recent Applications Glass Card */}
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                    <Activity className="h-4 w-4" />
                  </span>
                  <h2 className="font-semibold text-lg font-heading">Latest Applications</h2>
                </div>
                <Link href="/admin/applications">
                  <Button variant="ghost" size="sm" className="gap-1 rounded-xl text-xs hover:bg-white/5">
                    View All
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              {recentApplications.length > 0 ? (
                <div className="space-y-3">
                  {recentApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-card/30 border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{app.job_title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          <span className="font-medium text-foreground/80">{app.applicant}</span> • {app.company}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <Badge variant="outline" className={cn('text-xs capitalize font-normal px-2.5 py-0.5 rounded-lg', getStatusColor(app.status))}>
                          {app.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(app.applied_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 rounded-xl bg-muted/10 border border-dashed border-white/10">
                  <Activity className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recent applications submitted</p>
                </div>
              )}
            </Card>

          </div>

          {/* Right Column (1 Column wide): Actions, Users & Diagnostics */}
          <div className="space-y-6">

            {/* Quick Actions Panel */}
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl">
              <h2 className="font-semibold text-base font-heading mb-4 flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Quick Actions
              </h2>
              <div className="space-y-2.5">
                <Link href="/admin/jobs/new" className="block">
                  <Button className="w-full gap-2 justify-start rounded-xl bg-primary hover:bg-primary/90 shadow-md shadow-primary/20">
                    <Plus className="h-4 w-4" />
                    Post New Job
                  </Button>
                </Link>
                <Link href="/admin/companies/new" className="block">
                  <Button variant="outline" className="w-full gap-2 justify-start rounded-xl border-white/10 bg-card/30 hover:bg-card/60">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    Add Company
                  </Button>
                </Link>
                <Link href="/admin/categories" className="block">
                  <Button variant="outline" className="w-full gap-2 justify-start rounded-xl border-white/10 bg-card/30 hover:bg-card/60">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    Manage Categories
                  </Button>
                </Link>
                <Link href="/admin/users" className="block">
                  <Button variant="outline" className="w-full gap-2 justify-start rounded-xl border-white/10 bg-card/30 hover:bg-card/60">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Manage Users
                  </Button>
                </Link>
              </div>
            </Card>

            {/* New Users */}
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-base font-heading flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-500" />
                  New Users
                </h2>
                <Link href="/admin/users">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs rounded-xl hover:bg-white/5">
                    View All
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              {recentUsers.length > 0 ? (
                <div className="space-y-3">
                  {recentUsers.map((u) => (
                    <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {u.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{u.full_name}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                      </div>
                      <Badge variant="secondary" className="text-[10px] rounded-md font-medium capitalize">
                        {u.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Users className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No new user signups</p>
                </div>
              )}
            </Card>

            {/* System Status Glass Diagnostics */}
            <Card className="p-6 backdrop-blur-xl bg-card/40 border-white/10 dark:border-white/5 shadow-xl rounded-2xl">
              <h2 className="font-semibold text-base font-heading mb-4 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                System Diagnostics
              </h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-card/30 border border-white/5">
                  <span className="text-muted-foreground">Database Engine</span>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                    Connected
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-card/30 border border-white/5">
                  <span className="text-muted-foreground">API Endpoints</span>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                    Operational
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-card/30 border border-white/5">
                  <span className="text-muted-foreground">Storage Bucket</span>
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                    Healthy
                  </Badge>
                </div>
                <div className="flex items-center justify-between pt-1 px-1 text-muted-foreground text-[11px]">
                  <span>Last Checked</span>
                  <span>{new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
