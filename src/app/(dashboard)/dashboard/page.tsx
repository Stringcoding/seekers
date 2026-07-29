'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Briefcase,
  Bookmark,
  Clock,
  Users,
  Bell,
  Activity,
  Search,
  Eye,
  Trash2,
  Edit,
  X,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock as ClockIcon,
  Zap,
  Check,
  TrendingUp,
  MapPin,
  Building2,
  DollarSign,
  Layers,
  ChevronRight,
  LogOut // ✅ Added LogOut icon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';

// ============================================
// TYPES
// ============================================

interface DashboardStats {
  savedJobsCount: number;
  applicationsCount: number;
  pendingApplications: number;
  reviewedApplications: number;
  successfulApplications: number;
  unreadNotifications: number;
}

interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  country: string | null;
  city: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  opt_in_talent_pool: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

interface SavedJob {
  id: string;
  job_id: string;
  created_at: string;
  jobs: {
    title: string | null;
    company: string | null;
    location: string | null;
    salary: string | null;
    slug: string | null;
  } | null;
}

interface Application {
  id: string;
  job_id: string;
  status: string;
  applied_at: string;
  jobs: {
    title: string | null;
    company: string | null;
    location: string | null;
    salary: string | null;
    slug: string | null;
  } | null;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  link: string | null;
}

interface Activity {
  id: string;
  action_type: string;
  created_at: string;
  metadata: any;
}

// ============================================
// COMPONENT
// ============================================

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth(); // ✅ Added signOut
  const { addError, addSuccess } = useToast();
  const { country } = useCountry();
  const supabase = createClient();

  // State
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    savedJobsCount: 0,
    applicationsCount: 0,
    pendingApplications: 0,
    reviewedApplications: 0,
    successfulApplications: 0,
    unreadNotifications: 0,
  });
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'saved' | 'applications'>('overview');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, authLoading, router]);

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

  // Fetch dashboard data
  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      setIsLoading(true);

      try {
        // 1. Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;
        setProfile(profileData);

        // 2. Fetch stats - manual aggregation
        // Saved jobs count
        const { count: savedCount } = await supabase
          .from('saved_jobs')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // Applications count
        const { count: appCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // Pending applications
        const { count: pendingCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'pending');

        // Reviewed applications
        const { count: reviewedCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'reviewed');

        // Successful applications (hired or offered)
        const { count: successCount } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .in('status', ['hired', 'offered', 'accepted']);

        // Unread notifications
        const { count: unreadCount } = await supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false);

        setStats({
          savedJobsCount: savedCount || 0,
          applicationsCount: appCount || 0,
          pendingApplications: pendingCount || 0,
          reviewedApplications: reviewedCount || 0,
          successfulApplications: successCount || 0,
          unreadNotifications: unreadCount || 0,
        });

        // 3. Fetch saved jobs with proper data transformation
        const { data: savedJobsData, error: savedJobsError } = await supabase
          .from('saved_jobs')
          .select(`
            id,
            job_id,
            created_at,
            jobs:job_id (
              title,
              company,
              location,
              salary,
              slug
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (savedJobsError) throw savedJobsError;

        // Transform saved jobs data
        const transformedSavedJobs: SavedJob[] = (savedJobsData || []).map((item: any) => {
          const jobData = item.jobs;
          return {
            id: item.id || '',
            job_id: item.job_id || '',
            created_at: item.created_at || new Date().toISOString(),
            jobs: jobData ? {
              title: jobData.title || null,
              company: jobData.company || null,
              location: jobData.location || null,
              salary: jobData.salary || null,
              slug: jobData.slug || null,
            } : null,
          };
        });
        setSavedJobs(transformedSavedJobs);

        // 4. Fetch recent applications with proper data transformation
        const { data: applicationsData, error: applicationsError } = await supabase
          .from('applications')
          .select(`
            id,
            job_id,
            status,
            applied_at,
            jobs:job_id (
              title,
              company,
              location,
              salary,
              slug
            )
          `)
          .eq('user_id', user.id)
          .order('applied_at', { ascending: false })
          .limit(5);

        if (applicationsError) throw applicationsError;

        // Transform applications data
        const transformedApplications: Application[] = (applicationsData || []).map((item: any) => {
          const jobData = item.jobs;
          return {
            id: item.id || '',
            job_id: item.job_id || '',
            status: item.status || 'pending',
            applied_at: item.applied_at || new Date().toISOString(),
            jobs: jobData ? {
              title: jobData.title || null,
              company: jobData.company || null,
              location: jobData.location || null,
              salary: jobData.salary || null,
              slug: jobData.slug || null,
            } : null,
          };
        });
        setRecentApplications(transformedApplications);

        // 5. Fetch unread notifications
        const { data: notificationsData, error: notificationsError } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_read', false)
          .order('created_at', { ascending: false })
          .limit(10);

        if (notificationsError) throw notificationsError;
        setNotifications(notificationsData || []);

        // 6. Fetch recent activity
        const { data: activityData, error: activityError } = await supabase
          .from('user_activity')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (activityError) throw activityError;
        setRecentActivity(activityData || []);

      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        addError('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, supabase, addError]);

  // Handle notification read
  const markNotificationRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      setStats(prev => ({ ...prev, unreadNotifications: Math.max(0, prev.unreadNotifications - 1) }));

    } catch (error: any) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Handle mark all as read
  const markAllNotificationsRead = async () => {
    if (notifications.length === 0) return;

    try {
      const notificationIds = notifications.map(n => n.id);

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .in('id', notificationIds);

      if (error) throw error;

      setNotifications([]);
      setStats(prev => ({ ...prev, unreadNotifications: 0 }));

      addSuccess('All notifications marked as read');

    } catch (error: any) {
      console.error('Error marking all notifications as read:', error);
      addError('Failed to mark notifications as read');
    }
  };

  // Remove saved job handler
  const handleRemoveSavedJob = async (savedJobId: string) => {
    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', savedJobId);

      if (error) throw error;

      setSavedJobs(prev => prev.filter(j => j.id !== savedJobId));
      setStats(prev => ({ ...prev, savedJobsCount: Math.max(0, prev.savedJobsCount - 1) }));
      addSuccess('Job removed from saved list');
    } catch (error: any) {
      console.error('Error removing saved job:', error);
      addError('Failed to remove saved job');
    }
  };

  // Loading state skeleton
  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64 bg-muted/40 rounded-xl" />
            <Skeleton className="h-4 w-80 bg-muted/40 rounded-xl" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 bg-muted/40 rounded-xl" />
            <Skeleton className="h-10 w-28 bg-muted/40 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full bg-muted/40 rounded-2xl" />
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-80 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-80 w-full bg-muted/40 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-64 w-full bg-muted/40 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-16">
      {/* Ambient Background Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-primary/15 via-indigo-500/10 to-purple-500/15 blur-[120px] pointer-events-none -z-10 rounded-full" />

      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">

        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/40">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Engineering Hub</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70">
              Welcome back, {profile?.full_name || 'User'}! 👋
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Here is what is happening with your AI training opportunities and application metrics.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/jobs">
              <Button className="rounded-xl shadow-md shadow-primary/20 gap-2 font-medium">
                <Search className="h-4 w-4" />
                Find Opportunities
              </Button>
            </Link>
            <Link href="/dashboard/profile/edit">
              <Button variant="outline" className="rounded-xl border-border/60 hover:bg-muted/50 gap-2 font-medium">
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
            </Link>
            {/* ✅ Added Logout Button */}
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 gap-2 font-medium"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Saved Jobs Stat */}
          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saved Jobs</span>
              <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20 group-hover:scale-110 transition-transform">
                <Bookmark className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold tracking-tight mt-3">{stats.savedJobsCount}</div>
            <button onClick={() => setActiveTab('saved')} className="text-xs text-primary hover:underline font-medium mt-2 inline-flex items-center gap-1">
              Manage saved roles <ChevronRight className="h-3 w-3" />
            </button>
          </Card>

          {/* Applications Stat */}
          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Applications</span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-110 transition-transform">
                <Briefcase className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold tracking-tight mt-3">{stats.applicationsCount}</div>
            <button onClick={() => setActiveTab('applications')} className="text-xs text-purple-400 hover:underline font-medium mt-2 inline-flex items-center gap-1">
              View application history <ChevronRight className="h-3 w-3" />
            </button>
          </Card>

          {/* Pending Reviews Stat */}
          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Review</span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform">
                <ClockIcon className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold tracking-tight mt-3">{stats.pendingApplications}</div>
            <span className="text-xs text-muted-foreground mt-2 block">
              {stats.reviewedApplications} reviewed by teams
            </span>
          </Card>

          {/* Notifications Stat */}
          <Card className="p-5 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notifications</span>
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 group-hover:scale-110 transition-transform">
                <Bell className="h-4 w-4" />
              </div>
            </div>
            <div className="text-3xl font-bold tracking-tight mt-3">{stats.unreadNotifications}</div>
            {stats.unreadNotifications > 0 ? (
              <button
                onClick={markAllNotificationsRead}
                className="text-xs text-rose-400 hover:underline font-medium mt-2 inline-block"
              >
                Clear all unread
              </button>
            ) : (
              <span className="text-xs text-muted-foreground mt-2 block">All caught up</span>
            )}
          </Card>

        </div>

        {/* Main Dashboard Layout */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left Column: Segmented Tabs & Activity/Jobs */}
          <div className="lg:col-span-2 space-y-6">

            {/* Segmented Glass Tab Controller */}
            <div className="flex p-1.5 bg-muted/40 backdrop-blur-md rounded-2xl border border-border/50 w-fit">
              {(['overview', 'saved', 'applications'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all duration-200',
                    activeTab === tab
                      ? 'bg-background text-foreground shadow-sm border border-border/60'
                      : 'hover:text-foreground text-muted-foreground'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">

                {/* Recent Activity Card */}
                <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
                    <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
                      <Activity className="h-4 w-4 text-primary" />
                      Recent Activity
                    </h3>
                    <span className="text-xs text-muted-foreground">Past 7 days</span>
                  </div>

                  {recentActivity.length > 0 ? (
                    <div className="space-y-4">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3.5 pb-4 border-b border-border/30 last:border-0 last:pb-0">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                            {activity.action_type === 'saved_job' && <Bookmark className="h-4 w-4" />}
                            {activity.action_type === 'applied_job' && <Briefcase className="h-4 w-4" />}
                            {activity.action_type === 'profile_updated' && <User className="h-4 w-4" />}
                            {!['saved_job', 'applied_job', 'profile_updated'].includes(activity.action_type) && (
                              <Zap className="h-4 w-4" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {activity.action_type === 'saved_job' && 'Saved a new job listing'}
                              {activity.action_type === 'applied_job' && 'Submitted an application'}
                              {activity.action_type === 'profile_updated' && 'Updated your profile'}
                              {!['saved_job', 'applied_job', 'profile_updated'].includes(activity.action_type) && (
                                activity.action_type?.replace(/_/g, ' ') || 'Activity recorded'
                              )}
                            </p>
                            <span className="text-[11px] text-muted-foreground">
                              {new Date(activity.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <div className="w-12 h-12 rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                        <Activity className="h-6 w-6 opacity-60" />
                      </div>
                      <p className="text-sm font-semibold">No recent activity</p>
                      <p className="text-xs text-muted-foreground mt-1">Explore job postings to populate your log.</p>
                    </div>
                  )}
                </Card>

                {/* Recommended Jobs Card - Static placeholder */}
                <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
                    <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-purple-400" />
                      Recommended AI Roles
                    </h3>
                    <Link href="/jobs" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                      View all <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-sm">AI Training Specialist & Evaluation</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">Mercor • Remote Global</p>
                          <p className="text-xs font-semibold text-primary mt-2">$45 – $65 / hr</p>
                        </div>
                        <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                          Featured
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                        <Button size="sm" className="rounded-xl h-8 text-xs gap-1">
                          <Eye className="h-3.5 w-3.5" /> View
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs gap-1 border-border/60">
                          <Bookmark className="h-3.5 w-3.5" /> Save
                        </Button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-sm">Prompt Engineering & Code Auditor</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">Turing • Remote</p>
                          <p className="text-xs font-semibold text-primary mt-2">$120,000 – $150,000 / yr</p>
                        </div>
                        <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px]">
                          Verified
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                        <Button size="sm" className="rounded-xl h-8 text-xs gap-1">
                          <Eye className="h-3.5 w-3.5" /> View
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs gap-1 border-border/60">
                          <Bookmark className="h-3.5 w-3.5" /> Save
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

              </div>
            )}

            {/* SAVED JOBS TAB */}
            {activeTab === 'saved' && (
              <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl animate-in fade-in-50 duration-300">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
                  <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-primary" />
                    Saved Opportunities
                  </h3>
                  <Link href="/jobs" className="text-xs text-primary hover:underline font-semibold">
                    Browse more jobs →
                  </Link>
                </div>

                {savedJobs.length > 0 ? (
                  <div className="space-y-4">
                    {savedJobs.map((savedJob) => (
                      <div key={savedJob.id} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-sm">{savedJob.jobs?.title || 'Untitled Role'}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {savedJob.jobs?.company || 'Company'} • {savedJob.jobs?.location || 'Remote'}
                            </p>
                            <p className="text-xs text-primary font-medium mt-1.5">{savedJob.jobs?.salary || 'Salary not listed'}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveSavedJob(savedJob.id)}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                          {savedJob.jobs?.slug && (
                            <Link href={`/jobs/${savedJob.jobs.slug}`}>
                              <Button size="sm" className="rounded-xl h-8 text-xs gap-1">
                                <Eye className="h-3.5 w-3.5" /> View Role
                              </Button>
                            </Link>
                          )}
                          <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs gap-1 border-border/60">
                            <Briefcase className="h-3.5 w-3.5" /> Apply
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                      <Bookmark className="h-6 w-6 opacity-60" />
                    </div>
                    <p className="text-sm font-semibold">No saved jobs yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Bookmark roles during search to review them here.</p>
                  </div>
                )}
              </Card>
            )}

            {/* APPLICATIONS TAB */}
            {activeTab === 'applications' && (
              <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl animate-in fade-in-50 duration-300">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
                  <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-purple-400" />
                    Submitted Applications
                  </h3>
                  <span className="text-xs text-muted-foreground">{recentApplications.length} Total</span>
                </div>

                {recentApplications.length > 0 ? (
                  <div className="space-y-4">
                    {recentApplications.map((app) => {
                      const status = app.status || 'pending';
                      return (
                        <div key={app.id} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-sm">{app.jobs?.title || 'Position'}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {app.jobs?.company || 'Company'} • {app.jobs?.location || 'Remote'}
                              </p>

                              <div className="flex items-center gap-2.5 mt-2.5">
                                <Badge className={cn(
                                  'text-[10px] px-2.5 py-0.5 font-semibold rounded-lg',
                                  status === 'pending' && 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                                  status === 'reviewed' && 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                                  status === 'shortlisted' && 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                                  status === 'rejected' && 'bg-destructive/10 text-destructive border-destructive/20',
                                  status === 'hired' && 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-sm'
                                )}>
                                  {status.toUpperCase()}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground">
                                  Applied {new Date(app.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                              </div>
                            </div>

                            {app.jobs?.slug && (
                              <Link href={`/jobs/${app.jobs.slug}`}>
                                <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs border-border/60 gap-1">
                                  <Eye className="h-3.5 w-3.5" /> View Posting
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                      <Briefcase className="h-6 w-6 opacity-60" />
                    </div>
                    <p className="text-sm font-semibold">No applications submitted yet</p>
                    <Link href="/jobs" className="text-xs text-primary hover:underline mt-1.5 inline-block font-medium">
                      Find opportunities to apply →
                    </Link>
                  </div>
                )}
              </Card>
            )}

          </div>

          {/* Right Column: Profile Summary & Sidebar Cards */}
          <div className="space-y-6">

            {/* User Profile Card */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl text-center relative overflow-hidden">
              <div className="relative inline-block mb-2">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary/30 to-purple-500/30 border border-primary/30 flex items-center justify-center text-2xl font-bold text-primary mx-auto shadow-inner">
                  {profile?.full_name?.charAt(0) || 'U'}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background" />
              </div>

              <h3 className="font-bold text-base">{profile?.full_name || 'User Profile'}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">@{profile?.username || 'user'}</p>

              <div className="flex items-center justify-center gap-1.5 mt-3 flex-wrap">
                <Badge variant="outline" className="text-[10px] bg-muted/30 border-border/50">
                  {profile?.experience_level ? `${profile.experience_level} level` : 'Experience Not set'}
                </Badge>
                <Badge variant="outline" className="text-[10px] bg-muted/30 border-border/50">
                  {profile?.country || 'Location pending'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-5">
                <Link href="/dashboard/profile">
                  <Button size="sm" variant="outline" className="w-full rounded-xl border-border/60 text-xs gap-1">
                    <User className="h-3.5 w-3.5" />
                    View
                  </Button>
                </Link>
                <Link href="/dashboard/profile/edit">
                  <Button size="sm" className="w-full rounded-xl text-xs gap-1">
                    <Edit className="h-3.5 w-3.5" />
                    Edit Profile
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Quick Actions Card */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Quick Shortcuts</h4>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/jobs">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Search className="h-3.5 w-3.5 text-primary" /> Search
                  </Button>
                </Link>
                <button onClick={() => setActiveTab('saved')} className="w-full">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Bookmark className="h-3.5 w-3.5 text-amber-400" /> Saved
                  </Button>
                </button>
                <button onClick={() => setActiveTab('applications')} className="w-full">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Briefcase className="h-3.5 w-3.5 text-purple-400" /> Applications
                  </Button>
                </button>
                <Link href="/dashboard/talent-pool">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Users className="h-3.5 w-3.5 text-emerald-400" /> Talent Pool
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Notifications Widget */}
            <Card className="p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/30">
                <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-rose-400" /> Notifications
                </h4>
                {notifications.length > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-primary hover:underline font-medium"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {notifications.slice(0, 5).map((n) => (
                    <div key={n.id} className="p-3 rounded-xl bg-muted/30 border border-border/30 text-xs space-y-1 relative group">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground leading-snug">{n.title}</p>
                        <button
                          onClick={() => markNotificationRead(n.id)}
                          className="text-muted-foreground hover:text-foreground shrink-0"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-muted-foreground text-[11px]">{n.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400/80 mx-auto mb-1.5" />
                  All notifications caught up!
                </div>
              )}
            </Card>

            {/* Talent Pool Status Callout */}
            <Card className="p-5 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent backdrop-blur-xl border border-primary/20 shadow-lg rounded-2xl relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] mb-2">
                    DISCOVERY STATUS
                  </Badge>
                  <h4 className="font-bold text-sm">Talent Pool Visibility</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {profile?.opt_in_talent_pool
                      ? 'Your profile is live for top employers to query directly.'
                      : 'Opt into the talent pool to get direct inbound requests.'}
                  </p>
                </div>
              </div>

              <Link href="/dashboard/talent-pool" className="block mt-4">
                <Button size="sm" className="w-full rounded-xl text-xs gap-1 font-semibold">
                  {profile?.opt_in_talent_pool ? 'Manage Settings' : 'Opt In Now'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>

          </div>

        </div>

      </div>
    </div>
  );
}
