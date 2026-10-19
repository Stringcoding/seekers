// src/app/(dashboard)/dashboard/page.tsx

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User, Briefcase, Bookmark, Bell, Activity, Search, Eye, Trash2, Edit, X,
  ArrowRight, Sparkles, CheckCircle2, Clock as ClockIcon, Zap, Target, Award,
  Users, LogOut, Settings, MoreVertical, RefreshCw, ArrowUpRight, ArrowDownRight,
  Loader2, Rocket, Globe,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { useCountry } from '@/providers/country-provider';
import { createClient } from '@/lib/supabase/client';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { CountrySelector } from '@/components/country/country-selector';

const supabase = createClient();

// ============================================
// UTILITIES
// ============================================

function formatTimeAgo(date: string | Date | null | undefined): string {
  if (!date) return 'Just now';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Just now';
    const diff = Math.floor((new Date().getTime() - d.getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return 'Just now'; }
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name.split(' ').map((word) => word[0]).join('').toUpperCase().slice(0, 2);
}

// ============================================
// TYPES
// ============================================

interface DashboardStats {
  savedJobsCount: number; applicationsCount: number; pendingApplications: number;
  reviewedApplications: number; successfulApplications: number; unreadNotifications: number;
  profileCompletion: number; jobsInCountry: number; worldwideJobs: number;
}

interface Profile {
  id: string; full_name: string | null; username: string | null; avatar_url: string | null;
  country: string | null; city: string | null; experience_level: string | null;
  current_occupation: string | null; employer: string | null; opt_in_talent_pool: boolean;
  is_verified: boolean; bio?: string | null; linkedin_url?: string | null;
  github_url?: string | null; website_url?: string | null; created_at: string; updated_at: string;
}

interface SavedJob {
  id: string; job_id: string; created_at: string;
  jobs: {
    id: string; title: string | null; company_id: string | null; location: string | null;
    salary_min: number | null; salary_max: number | null; salary_currency: string | null;
    slug: string | null; is_remote: boolean; is_featured: boolean; is_worldwide: boolean;
    employment_type: string | null; countries: string[];
    companies: { name: string; logo_url: string | null; } | null;
  } | null;
}

interface Application {
  id: string; job_id: string; status: string; applied_at: string;
  jobs: {
    id: string; title: string | null; company_id: string | null; location: string | null;
    salary_min: number | null; salary_max: number | null; salary_currency: string | null;
    slug: string | null; is_remote: boolean; is_featured: boolean; is_worldwide: boolean;
    employment_type: string | null; countries: string[];
    companies: { name: string; logo_url: string | null; } | null;
  } | null;
}

interface Notification {
  id: string; user_id: string; title: string; message: string; type: string;
  is_read: boolean; created_at: string; read_at: string | null; link: string | null; data: any;
}

interface Activity {
  id: string; user_id: string; action_type: string; entity_type: string | null;
  entity_id: string | null; metadata: any; created_at: string;
}

interface RecommendedJob {
  id: string; title: string; slug: string; company: string; company_id: string;
  location: string | null; salary: string | null; salary_min: number | null;
  salary_max: number | null; salary_currency: string | null; is_remote: boolean;
  is_featured: boolean; is_worldwide: boolean; countries: string[]; type: string | null; match_score: number;
}

// ============================================
// COMPONENTS
// ============================================

function StatsCard({ label, value, icon, color, subValue }: { label: string; value: number; icon: React.ReactNode; color: string; subValue?: string; }) {
  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 backdrop-blur-xl p-4 sm:p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br from-primary/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</p>
          {subValue && <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">{subValue}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110', color)}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

function SectionHeader({ icon, title, description, action }: { icon: React.ReactNode; title: string; description?: string; action?: React.ReactNode; }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">{icon}</div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold tracking-tight sm:text-base">{title}</h3>
          {description && <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function Avatar({ src, name, size = 'md', className }: { src: string | null | undefined; name: string; size?: 'sm' | 'md' | 'lg'; className?: string; }) {
  const [imageError, setImageError] = useState(false);
  const sizeClasses = { sm: 'h-10 w-10 text-xs', md: 'h-14 w-14 text-base sm:h-16 sm:w-16', lg: 'h-20 w-20 text-xl sm:h-24 sm:w-24' };
  if (src && !imageError) {
    return (
      <div className={cn('relative shrink-0 overflow-hidden rounded-2xl border border-primary/30 bg-linear-to-br from-primary/20 to-purple-500/20', sizeClasses[size], className)}>
        <img src={src} alt={name || 'Avatar'} className="h-full w-full object-cover" onError={() => setImageError(true)} />
      </div>
    );
  }
  return (
    <div className={cn('flex shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-linear-to-br from-primary/20 to-purple-500/20 font-bold text-primary shadow-inner', sizeClasses[size], className)}>
      {getInitials(name)}
    </div>
  );
}

// ============================================
// MAIN CONTENT
// ============================================

function DashboardContent() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { selectedCountry, isWorldwide: userIsWorldwide } = useCountry();
  const { addError, addSuccess } = useToast();

  const refreshInProgressRef = useRef(false);
  const mountedRef = useRef(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    savedJobsCount: 0, applicationsCount: 0, pendingApplications: 0,
    reviewedApplications: 0, successfulApplications: 0, unreadNotifications: 0,
    profileCompletion: 0, jobsInCountry: 0, worldwideJobs: 0,
  });

  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'saved' | 'applications'>('overview');
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  // ============================================
  // FETCH DATA LOGIC
  // ============================================

  const fetchCountryJobCounts = useCallback(async () => {
    if (!user) return;
    try {
      const userCountry = userIsWorldwide ? 'WW' : selectedCountry;
      const { count: jobsInCountry } = await supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').or(`countries.cs.{${userCountry}},is_worldwide.eq.true`);
      const { count: worldwideJobs } = await supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_worldwide', true);
      setStats((prev) => ({ ...prev, jobsInCountry: jobsInCountry || 0, worldwideJobs: worldwideJobs || 0 }));
    } catch (error) { console.warn('Failed to fetch country job counts:', error); }
  }, [user, selectedCountry, userIsWorldwide]);

  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.from('saved_jobs').select(`id, job_id, created_at, jobs:job_id ( id, title, company_id, location, salary_min, salary_max, salary_currency, slug, is_remote, is_featured, is_worldwide, employment_type, countries, companies:company_id ( name, logo_url ) )`).eq('user_id', user.id).order('created_at', { ascending: false }).limit(5);
      if (error) return;
      const transformed = (data || []).map((item: any) => ({ id: item.id, job_id: item.job_id, created_at: item.created_at, jobs: item.jobs ? { ...item.jobs, companies: item.jobs.companies || null } : null }));
      setSavedJobs(transformed);
      const { count } = await supabase.from('saved_jobs').select('id', { count: 'exact', head: true }).eq('user_id', user.id);
      setStats((prev) => ({ ...prev, savedJobsCount: count || 0 }));
    } catch (error) { console.warn('Unexpected saved jobs error:', error); }
  }, [user]);

  const fetchDashboardData = useCallback(async (options?: { silent?: boolean }) => {
    if (!user || refreshInProgressRef.current) return;
    refreshInProgressRef.current = true;
    if (!options?.silent) setIsLoading(true);

    try {
      const { data: profileData, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (profileError) throw profileError;
      setProfile(profileData);

      const { data: statsData } = await supabase.rpc('get_user_dashboard_stats', { p_user_id: user.id });
      const fields = [profileData?.full_name, profileData?.username, profileData?.bio, profileData?.country, profileData?.city, profileData?.experience_level, profileData?.current_occupation, profileData?.linkedin_url || profileData?.github_url || profileData?.website_url];
      const filled = fields.filter((f) => f !== null && f !== undefined && String(f).trim().length > 0).length;

      setStats((prev) => ({
        ...prev,
        applicationsCount: statsData?.applications_count ?? prev.applicationsCount,
        pendingApplications: statsData?.pending_applications ?? prev.pendingApplications,
        reviewedApplications: statsData?.reviewed_applications ?? prev.reviewedApplications,
        successfulApplications: statsData?.successful_applications ?? prev.successfulApplications,
        unreadNotifications: statsData?.unread_notifications ?? prev.unreadNotifications,
        profileCompletion: Math.round((filled / fields.length) * 100),
      }));

      await fetchCountryJobCounts();
      const { data: activityData } = await supabase.rpc('get_user_recent_activity', { p_user_id: user.id, p_limit: 5 });
      setRecentActivity(activityData || []);
      const { data: recommendedData } = await supabase.from('recommended_jobs').select('*').limit(3);
      setRecommendedJobs(recommendedData || []);
      await fetchSavedJobs();

      const { data: applicationsData } = await supabase.from('applications').select(`id, job_id, status, applied_at, jobs:job_id ( id, title, company_id, location, salary_min, salary_max, salary_currency, slug, is_remote, is_featured, is_worldwide, employment_type, countries, companies:company_id ( name, logo_url ) )`).eq('user_id', user.id).order('applied_at', { ascending: false }).limit(5);
      setRecentApplications((applicationsData || []).map((item: any) => ({ id: item.id, job_id: item.job_id, status: item.status || 'pending', applied_at: item.applied_at, jobs: item.jobs ? { ...item.jobs, companies: item.jobs.companies || null } : null })));

      const { data: notificationsData } = await supabase.from('notifications').select('*').eq('user_id', user.id).eq('is_read', false).order('created_at', { ascending: false }).limit(10);
      setNotifications(notificationsData || []);
    } catch (error: any) {
      if (!options?.silent) addError('Failed to load dashboard data');
    } finally {
      refreshInProgressRef.current = false;
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, fetchSavedJobs, fetchCountryJobCounts, addError]);

  useEffect(() => {
    if (!user) return;
    void fetchDashboardData().then(() => { mountedRef.current = true; });
  }, [user, fetchDashboardData]);

  useEffect(() => {
    if (user && mountedRef.current) void fetchCountryJobCounts();
  }, [user, selectedCountry, userIsWorldwide, fetchCountryJobCounts]);

  const handleLogout = async () => {
    try { await signOut(); router.push('/'); } catch (error) { addError('Failed to log out'); }
    setShowLogoutDialog(false);
  };

  const handleRemoveSavedJob = async (savedJobId: string) => {
    try {
      await supabase.from('saved_jobs').delete().eq('id', savedJobId).eq('user_id', user?.id);
      setSavedJobs((prev) => prev.filter((j) => j.id !== savedJobId));
      setStats((prev) => ({ ...prev, savedJobsCount: Math.max(0, prev.savedJobsCount - 1) }));
      addSuccess('Job removed');
    } catch (error) { addError('Failed to remove'); }
  };

  // ============================================
  // RENDER
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"><Skeleton className="h-96 rounded-2xl" /><Skeleton className="h-96 rounded-2xl" /></div>
      </div>
    );
  }

  const displayCountryName = userIsWorldwide ? 'Worldwide' : getCountryName(selectedCountry) || selectedCountry;
  const displayCountryFlag = userIsWorldwide ? '🌍' : getCountryFlag(selectedCountry) || '🌍';

  return (
    // 🟢 FIXED: Removed min-h-screen and extra wrappers so it snaps to the top
    <div className="space-y-6 pb-12">
      
      {/* HEADER */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
            <Sparkles className="h-3.5 w-3.5" /> AI Engineering Hub
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            Welcome back, <span className="bg-linear-to-r from-primary to-purple-500 bg-clip-text text-transparent">{profile?.full_name?.split(' ')[0] || 'User'}</span>
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">Track your opportunities, applications, and career progress.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { setIsRefreshing(true); fetchDashboardData(); addSuccess('Refreshed'); }} disabled={isRefreshing} className="h-10 gap-2 rounded-xl">
            {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Link href="/jobs"><Button className="h-10 gap-2 rounded-xl shadow-lg shadow-primary/20"><Search className="h-4 w-4" /> Find Jobs</Button></Link>
        </div>
      </header>

      {/* COUNTRY SELECTOR & STATS */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div><CountrySelector variant="full" /></div>
        <Card className="rounded-2xl border-primary/10 bg-primary/[0.035] p-5 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><Globe className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Your Market</p><p className="truncate text-sm font-black">{displayCountryFlag} {displayCountryName}</p></div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/40 bg-background/60 p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">In Country</p><p className="mt-1 text-lg font-black text-primary">{stats.jobsInCountry.toLocaleString()}</p></div>
            <div className="rounded-xl border border-border/40 bg-background/60 p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">Worldwide</p><p className="mt-1 text-lg font-black text-blue-600">{stats.worldwideJobs.toLocaleString()}</p></div>
          </div>
        </Card>
      </section>

      {/* STATS CARDS */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatsCard label="Saved Jobs" value={stats.savedJobsCount} icon={<Bookmark className="h-4 w-4 text-primary" />} color="border-primary/20 bg-primary/10 text-primary" />
        <StatsCard label="Applications" value={stats.applicationsCount} icon={<Briefcase className="h-4 w-4 text-purple-400" />} color="border-purple-500/20 bg-purple-500/10 text-purple-400" />
        <StatsCard label="In Review" value={stats.pendingApplications} icon={<ClockIcon className="h-4 w-4 text-amber-400" />} color="border-amber-500/20 bg-amber-500/10 text-amber-400" subValue={`${stats.reviewedApplications} reviewed`} />
        <StatsCard label="Notifications" value={stats.unreadNotifications} icon={<Bell className="h-4 w-4 text-rose-400" />} color="border-rose-500/20 bg-rose-500/10 text-rose-400" subValue={stats.unreadNotifications > 0 ? 'Unread' : 'All caught up'} />
      </section>

      {/* PROFILE COMPLETION */}
      <Card className="relative overflow-hidden rounded-2xl border-primary/20 bg-linear-to-br from-primary/10 via-background/60 to-purple-500/5 p-5 shadow-sm backdrop-blur-xl sm:p-6">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary sm:h-12 sm:w-12"><Target className="h-5 w-5 sm:h-6 sm:w-6" /></div>
            <div className="min-w-0"><h2 className="text-sm font-bold sm:text-base">Profile Completion</h2><p className="mt-0.5 text-xs text-muted-foreground">Complete your profile to stand out.</p></div>
          </div>
          <div className="flex-1 lg:px-4">
            <div className="mb-2 flex items-center justify-between text-[11px]"><span className="text-muted-foreground">Strength</span><span className="font-semibold text-primary">{stats.profileCompletion}%</span></div>
            <Progress value={stats.profileCompletion} className="h-2" />
          </div>
          <Link href="/dashboard/profile/edit"><Button size="sm" variant="outline" className="h-9 w-full gap-2 rounded-xl sm:w-auto"><Edit className="h-3.5 w-3.5" /> Update</Button></Link>
        </div>
      </Card>

      {/* MAIN GRID */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-6">
          <div className="sticky top-2 z-20">
            <div className="flex w-full overflow-x-auto rounded-2xl border border-border/50 bg-background/80 p-1.5 shadow-sm backdrop-blur-xl sm:w-fit">
              {(['overview', 'saved', 'applications'] as const).map((tab) => (
                <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={cn('min-w-[110px] rounded-xl px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide transition-all sm:min-w-[125px]', activeTab === tab ? 'border border-border/60 bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground')}>
                  {tab === 'overview' ? 'Activity' : tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm sm:p-6">
                <SectionHeader icon={<Activity className="h-4 w-4" />} title="Recent Activity" description="Your latest activity" />
                <div className="pt-5">
                  {recentActivity.length > 0 ? recentActivity.map((activity) => (
                    <div key={activity.id} className="flex gap-4 pb-5 last:pb-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><Zap className="h-4 w-4" /></div>
                      <div><p className="text-sm font-semibold capitalize">{activity.action_type.replace(/_/g, ' ')}</p><p className="text-[11px] text-muted-foreground">{formatTimeAgo(activity.created_at)}</p></div>
                    </div>
                  )) : <p className="text-xs text-muted-foreground text-center py-6">No recent activity</p>}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'saved' && (
            <Card className="rounded-2xl border-border/50 bg-background/60 p-5 sm:p-6">
              <SectionHeader icon={<Bookmark className="h-4 w-4" />} title="Saved Opportunities" />
              <div className="pt-5 space-y-3">
                {savedJobs.length > 0 ? savedJobs.map((sj) => (
                  <div key={sj.id} className="rounded-2xl border border-border/40 bg-muted/10 p-4 flex justify-between">
                    <div><h4 className="text-sm font-bold">{sj.jobs?.title}</h4><p className="text-xs text-muted-foreground">{sj.jobs?.companies?.name}</p></div>
                    <Button size="icon" variant="ghost" onClick={() => handleRemoveSavedJob(sj.id)}><Trash2 className="h-4 w-4 text-rose-500" /></Button>
                  </div>
                )) : <p className="text-xs text-muted-foreground text-center py-6">No saved jobs.</p>}
              </div>
            </Card>
          )}

          {activeTab === 'applications' && (
            <Card className="rounded-2xl border-border/50 bg-background/60 p-5 sm:p-6">
              <SectionHeader icon={<Briefcase className="h-4 w-4" />} title="Applications" />
              <div className="pt-5 space-y-3">
                {recentApplications.length > 0 ? recentApplications.map((app) => (
                  <div key={app.id} className="rounded-2xl border border-border/40 bg-muted/10 p-4">
                    <h4 className="text-sm font-bold">{app.jobs?.title}</h4><Badge className="mt-2">{app.status}</Badge>
                  </div>
                )) : <p className="text-xs text-muted-foreground text-center py-6">No applications yet.</p>}
              </div>
            </Card>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <aside className="min-w-0 space-y-6">
          <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <Avatar src={profile?.avatar_url} name={profile?.full_name || 'U'} size="lg" />
              <div><h3 className="text-base font-bold">{profile?.full_name || 'User'}</h3><p className="text-xs text-muted-foreground">@{profile?.username || 'user'}</p></div>
            </div>
            <Link href="/dashboard/profile"><Button className="mt-4 w-full rounded-xl">View Profile</Button></Link>
          </Card>
          <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm">
            <h4 className="text-sm font-bold mb-4">Notifications</h4>
            {notifications.length > 0 ? notifications.map((n) => (
              <div key={n.id} className="text-xs border-b border-border/40 py-3 last:border-0"><p className="font-semibold">{n.title}</p><p className="text-muted-foreground mt-1">{n.message}</p></div>
            )) : <p className="text-xs text-muted-foreground text-center py-4">All caught up!</p>}
          </Card>
        </aside>

      </div>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Logout?</AlertDialogTitle><AlertDialogDescription>Are you sure?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleLogout} className="bg-rose-500 text-white">Logout</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ErrorBoundary onError={(e) => console.error(e)} onReset={() => window.location.reload()}>
      <DashboardContent />
    </ErrorBoundary>
  );
}
