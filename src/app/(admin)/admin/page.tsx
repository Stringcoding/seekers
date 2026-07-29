'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Layers,
  Settings,
  TrendingUp,
  LogOut,
  Sparkles,
  ArrowRight,
  ChevronRight,
  User,
  Bell,
  Search,
  Menu,
  X,
  Shield,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Share2,
  Activity,
  Bookmark
} from 'lucide-react';
// ✅ Import from react-icons for missing icons
import { IoAnalyticsOutline } from 'react-icons/io5';
// ✅ Use existing icon from lucide-react instead
// TbReferral doesn't exist, using Share2 from lucide-react

import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

// ============================================
// TYPES
// ============================================

interface AdminStats {
  totalUsers: number;
  totalJobs: number;
  activeJobs: number;
  totalCompanies: number;
  pendingApplications: number;
  totalApplications: number;
  featuredJobs: number;
  newUsersThisMonth: number;
  newJobsThisWeek: number;
}

// ============================================
// COMPONENT
// ============================================

export default function AdminPage() {
  const router = useRouter();
  const { user, loading, isAdmin, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalJobs: 0,
    activeJobs: 0,
    totalCompanies: 0,
    pendingApplications: 0,
    totalApplications: 0,
    featuredJobs: 0,
    newUsersThisMonth: 0,
    newJobsThisWeek: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);

  // ✅ Redirect if not admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/sign-in?redirect=/admin');
      } else if (!isAdmin) {
        addError('You do not have admin privileges.');
        router.push('/');
      }
    }
  }, [user, loading, isAdmin, router, addError]);

  // ✅ Fetch real-time admin stats
  useEffect(() => {
    if (!user || !isAdmin) return;

    const fetchAdminStats = async () => {
      setIsLoading(true);

      try {
        // 1. Total users
        const { count: totalUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // 2. Total jobs & active jobs
        const { count: totalJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true });

        const { count: activeJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);

        // 3. Total companies
        const { count: totalCompanies } = await supabase
          .from('companies')
          .select('*', { count: 'exact', head: true });

        // 4. Applications stats
        const { count: totalApplications } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true });

        const { count: pendingApplications } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');

        // 5. Featured jobs
        const { count: featuredJobs } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_featured', true)
          .eq('is_active', true);

        // 6. New users this month
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { count: newUsersThisMonth } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfMonth.toISOString());

        // 7. New jobs this week
        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - 7);

        const { count: newJobsThisWeek } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .gte('posted_at', startOfWeek.toISOString());

        // 8. Recent activity (last 5)
        const { data: activityData } = await supabase
          .from('user_activity')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);

        setRecentActivity(activityData || []);

        // 9. Recent applications (last 5)
        const { data: applicationsData } = await supabase
          .from('applications')
          .select(`
            id,
            status,
            applied_at,
            profiles:user_id (full_name),
            jobs:job_id (title)
          `)
          .order('applied_at', { ascending: false })
          .limit(5);

        setRecentApplications(applicationsData || []);

        setStats({
          totalUsers: totalUsers || 0,
          totalJobs: totalJobs || 0,
          activeJobs: activeJobs || 0,
          totalCompanies: totalCompanies || 0,
          pendingApplications: pendingApplications || 0,
          totalApplications: totalApplications || 0,
          featuredJobs: featuredJobs || 0,
          newUsersThisMonth: newUsersThisMonth || 0,
          newJobsThisWeek: newJobsThisWeek || 0,
        });

      } catch (error: any) {
        console.error('Error fetching admin stats:', error);
        addError('Failed to load admin data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminStats();

    // ✅ Set up real-time subscription for live updates
    const subscription = supabase
      .channel('admin-dashboard')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'jobs' },
        () => { fetchAdminStats(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications' },
        () => { fetchAdminStats(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => { fetchAdminStats(); }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user, isAdmin, supabase, addError]);

  // ✅ Handle logout
  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
      addError('Failed to log out');
    }
  };

  // ✅ Navigation items with correct icons
  const navItems = [
    { href: '/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
    { href: '/admin/jobs', label: 'Jobs', icon: <Briefcase className="h-4 w-4" /> },
    { href: '/admin/companies', label: 'Companies', icon: <Building2 className="h-4 w-4" /> },
    { href: '/admin/categories', label: 'Categories', icon: <Layers className="h-4 w-4" /> },
    // ✅ Using Share2 (exists in lucide-react) for Referrals
    { href: '/admin/referrals', label: 'Referrals', icon: <Share2 className="h-4 w-4" /> },
    // ✅ Using IoAnalyticsOutline from react-icons for Analytics
    { href: '/admin/analytics', label: 'Analytics', icon: <IoAnalyticsOutline className="h-4 w-4" /> },
    { href: '/admin/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  // ✅ Stats cards with real data
  const statCards = [
    { 
      label: 'Total Users', 
      value: stats.totalUsers, 
      icon: <Users className="h-5 w-5" />, 
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      subtext: `${stats.newUsersThisMonth} new this month`
    },
    { 
      label: 'Active Jobs', 
      value: stats.activeJobs, 
      icon: <Briefcase className="h-5 w-5" />, 
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      subtext: `${stats.newJobsThisWeek} new this week`
    },
    { 
      label: 'Companies', 
      value: stats.totalCompanies, 
      icon: <Building2 className="h-5 w-5" />, 
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      subtext: 'Active partners'
    },
    { 
      label: 'Applications', 
      value: stats.totalApplications, 
      icon: <CheckCircle className="h-5 w-5" />, 
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      subtext: `${stats.pendingApplications} pending review`
    },
  ];

  // ✅ Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'reviewed': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'shortlisted': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'rejected': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'hired': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-sm';
      default: return 'bg-muted/10 text-muted-foreground border-border/20';
    }
  };

  // ✅ Get activity icon
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'saved_job': return <Bookmark className="h-4 w-4" />;
      case 'applied_job': return <Briefcase className="h-4 w-4" />;
      case 'profile_updated': return <User className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  // ✅ Loading state
  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  // ✅ If not admin, don't render
  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ✅ Admin Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-md shadow-primary/30">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Admin Panel</h1>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge className="bg-primary/10 text-primary border-primary/20 font-medium">
                <Shield className="h-3 w-3 mr-1" />
                Admin
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
              <button
                className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ✅ Sidebar Navigation */}
          <aside className="hidden lg:block w-56 shrink-0">
            <nav className="sticky top-24 space-y-1">
              {navItems.map((item) => {
                const isActive = item.href === '/admin' ? true : false;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    )}
                  >
                    <span className={isActive ? 'text-primary' : 'text-muted-foreground'}>
                      {item.icon}
                    </span>
                    {item.label}
                    {isActive && (
                      <ChevronRight className="h-4 w-4 ml-auto text-primary" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* ✅ Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
              <div className="fixed top-16 left-0 right-0 bg-background border-b shadow-xl p-4 space-y-1" onClick={(e) => e.stopPropagation()}>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-muted/50 transition-colors"
                  >
                    <span className="text-muted-foreground">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* ✅ Main Content */}
          <main className="flex-1 space-y-8">
            {/* Welcome Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent border border-primary/20">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Welcome back, {user.user_metadata?.full_name || 'Admin'}! 👋
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Real-time platform metrics and activity overview.
                  </p>
                </div>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Live Updates
                </Badge>
              </div>
            </div>

            {/* ✅ Stats Grid with Real Data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((stat, index) => (
                <Card key={index} className="p-5 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {stat.label}
                    </span>
                    <div className={cn('p-2 rounded-xl border', stat.color)}>
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-3xl font-bold tracking-tight mt-3">{stat.value.toLocaleString()}</div>
                  <span className="text-xs text-muted-foreground mt-1 block">{stat.subtext}</span>
                </Card>
              ))}
            </div>

            {/* ✅ Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 rounded-2xl">
                <h3 className="font-bold text-sm mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/admin/jobs/new">
                    <Button className="w-full justify-start gap-2 text-xs h-10">
                      <Briefcase className="h-4 w-4" />
                      Post Job
                    </Button>
                  </Link>
                  <Link href="/admin/users">
                    <Button variant="outline" className="w-full justify-start gap-2 text-xs h-10 border-border/60">
                      <Users className="h-4 w-4" />
                      Manage Users
                    </Button>
                  </Link>
                  <Link href="/admin/companies">
                    <Button variant="outline" className="w-full justify-start gap-2 text-xs h-10 border-border/60">
                      <Building2 className="h-4 w-4" />
                      Companies
                    </Button>
                  </Link>
                  <Link href="/admin/categories">
                    <Button variant="outline" className="w-full justify-start gap-2 text-xs h-10 border-border/60">
                      <Layers className="h-4 w-4" />
                      Categories
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 rounded-2xl">
                <h3 className="font-bold text-sm mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {recentActivity.length > 0 ? (
                    recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center gap-3 p-2 rounded-xl bg-muted/20 border border-border/30">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          {getActivityIcon(activity.action_type)}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-medium">
                            {activity.action_type?.replace(/_/g, ' ') || 'Activity'}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {new Date(activity.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-muted-foreground">No recent activity</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* ✅ Recent Applications */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm">Recent Applications</h3>
                <Link href="/admin/jobs" className="text-xs text-primary hover:underline">
                  View all →
                </Link>
              </div>
              {recentApplications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Applicant</th>
                        <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Position</th>
                        <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                        <th className="text-left py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentApplications.map((app) => (
                        <tr key={app.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="py-3 text-xs font-medium">{app.profiles?.full_name || 'Unknown'}</td>
                          <td className="py-3 text-xs text-muted-foreground">{app.jobs?.title || 'N/A'}</td>
                          <td className="py-3">
                            <Badge className={cn('text-[10px] font-medium', getStatusColor(app.status))}>
                              {app.status?.toUpperCase() || 'PENDING'}
                            </Badge>
                          </td>
                          <td className="py-3 text-xs text-muted-foreground">
                            {new Date(app.applied_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No applications yet</p>
                </div>
              )}
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}