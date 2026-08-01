// app/(dashboard)/dashboard/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  Bookmark,
  Bell,
  TrendingUp,
  Users,
  Clock,
  ChevronRight,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  Star,
  Eye,
  Loader2,
  Sparkles,
  Award,
  Target,
  Rocket,
  Brain,
  Zap,
  Medal,
  Crown,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Search,
  Filter,
  Plus,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  GraduationCap,
  BookOpen,
  BarChart3,
  Activity,
  Flame,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { formatDistanceToNow, format } from '@/lib/utils';

// =============================================
// TYPES
// =============================================

interface SavedJob {
  id: string;
  job_id: string;
  user_id: string;
  notes: string | null;
  created_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string | null;
    is_remote: boolean;
    is_featured: boolean;
    employment_type: string;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string;
    companies: {
      name: string;
      logo_url: string | null;
    } | null;
  } | null;
}

interface Application {
  id: string;
  job_id: string;
  user_id: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  applied_at: string;
  jobs: {
    id: string;
    title: string;
    slug: string;
    company_id: string;
    location: string | null;
    is_remote: boolean;
    is_featured: boolean;
    employment_type: string;
    companies: {
      name: string;
      logo_url: string | null;
    } | null;
  } | null;
}

interface DashboardStats {
  total_applications: number;
  pending_applications: number;
  reviewed_applications: number;
  successful_applications: number;
  saved_jobs_count: number;
  unread_notifications: number;
}

// =============================================
// SUB-COMPONENTS
// =============================================

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, subValue, trend }: StatsCardProps) {
  return (
    <Card className={cn(
      "p-4 bg-background/60 backdrop-blur-xl border border-border/50 transition-all",
      "hover:border-primary/20 hover:shadow-lg"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-0.5 text-xs mt-1",
              trend > 0 ? "text-emerald-500" : "text-rose-500"
            )}>
              {trend > 0 ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
          color
        )}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface SavedJobCardProps {
  savedJob: SavedJob;
  onRemove: (id: string) => void;
}

function SavedJobCard({ savedJob, onRemove }: SavedJobCardProps) {
  const job = savedJob.jobs;
  if (!job) return null;

  return (
    <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <Link href={`/jobs/${job.slug}`} className="hover:text-primary transition-colors">
            <h4 className="font-medium text-sm line-clamp-1">{job.title}</h4>
          </Link>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <Building2 className="h-3 w-3" />
              {job.companies?.name || 'Unknown Company'}
            </span>
            <span className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {job.is_remote ? 'Remote' : job.location || 'N/A'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-[10px]">
              {job.employment_type || 'Contract'}
            </Badge>
            {job.salary_min && job.salary_max && (
              <Badge variant="outline" className="text-[10px]">
                {job.salary_currency}{job.salary_min.toLocaleString()} - {job.salary_currency}{job.salary_max.toLocaleString()}
              </Badge>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0"
          onClick={() => onRemove(savedJob.id)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
        <Clock className="h-3 w-3" />
        Saved {formatDistanceToNow(new Date(savedJob.created_at), { addSuffix: true })}
      </div>
    </Card>
  );
}

interface ApplicationCardProps {
  application: Application;
}

function ApplicationCard({ application }: ApplicationCardProps) {
  const job = application.jobs;
  if (!job) return null;

  const getStatusBadge = () => {
    switch (application.status) {
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Pending</Badge>;
      case 'reviewed':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Reviewed</Badge>;
      case 'accepted':
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Accepted</Badge>;
      case 'rejected':
        return <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">Rejected</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card className="p-4 bg-background/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <Link href={`/jobs/${job.slug}`} className="hover:text-primary transition-colors">
            <h4 className="font-medium text-sm line-clamp-1">{job.title}</h4>
          </Link>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <Building2 className="h-3 w-3" />
              {job.companies?.name || 'Unknown Company'}
            </span>
            <span className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {job.is_remote ? 'Remote' : job.location || 'N/A'}
            </span>
          </div>
        </div>
        {getStatusBadge()}
      </div>
      <div className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
        <Calendar className="h-3 w-3" />
        Applied {formatDistanceToNow(new Date(application.applied_at), { addSuffix: true })}
      </div>
    </Card>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  // ============================================
  // FETCH DASHBOARD DATA
  // ============================================

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);

    try {
      // 1. Get user profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') throw profileError;
      setProfile(profileData || null);

      // 2. Get stats from dashboard_stats view
      const { data: statsData, error: statsError } = await supabase
        .from('dashboard_stats')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (statsError && statsError.code !== 'PGRST116') throw statsError;
      
      if (statsData) {
        setStats({
          total_applications: statsData.applications_count || 0,
          pending_applications: statsData.pending_applications || 0,
          reviewed_applications: statsData.reviewed_applications || 0,
          successful_applications: statsData.successful_applications || 0,
          saved_jobs_count: statsData.saved_jobs_count || 0,
          unread_notifications: statsData.unread_notifications || 0,
        });
      } else {
        setStats({
          total_applications: 0,
          pending_applications: 0,
          reviewed_applications: 0,
          successful_applications: 0,
          saved_jobs_count: 0,
          unread_notifications: 0,
        });
      }

      // 3. Fetch saved jobs
      const { data: savedJobsData, error: savedJobsError } = await supabase
        .from('saved_jobs')
        .select(`
          id,
          job_id,
          user_id,
          notes,
          created_at,
          jobs:job_id (
            id,
            title,
            slug,
            company_id,
            location,
            is_remote,
            is_featured,
            employment_type,
            salary_min,
            salary_max,
            salary_currency,
            companies:company_id (
              name,
              logo_url
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (savedJobsError) throw savedJobsError;
      setSavedJobs(savedJobsData || []);

      // 4. Fetch recent applications
      const { data: applicationsData, error: applicationsError } = await supabase
        .from('applications')
        .select(`
          id,
          job_id,
          user_id,
          status,
          applied_at,
          jobs:job_id (
            id,
            title,
            slug,
            company_id,
            location,
            is_remote,
            is_featured,
            employment_type,
            companies:company_id (
              name,
              logo_url
            )
          )
        `)
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false })
        .limit(5);

      if (applicationsError) throw applicationsError;
      setRecentApplications(applicationsData || []);

      // 5. Fetch notifications
      const { data: notificationsData, error: notificationsError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_read', false)
        .order('created_at', { ascending: false })
        .limit(10);

      if (notificationsError) throw notificationsError;
      setNotifications(notificationsData || []);

    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      addError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, supabase, addError]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  // ============================================
  // HANDLE REMOVE SAVED JOB
  // ============================================

  const handleRemoveSavedJob = async (savedJobId: string) => {
    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', savedJobId);

      if (error) throw error;

      setSavedJobs(prev => prev.filter(j => j.id !== savedJobId));
      
      // Update stats
      setStats(prev => prev ? {
        ...prev,
        saved_jobs_count: prev.saved_jobs_count - 1,
      } : null);

      addSuccess('Job removed from saved list');
    } catch (error: any) {
      console.error('Error removing saved job:', error);
      addError('Failed to remove saved job');
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back, {profile?.full_name || user?.email?.split('@')[0] || 'User'}! 👋
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsRefreshing(true);
              fetchDashboardData();
              addSuccess('Dashboard refreshed');
            }}
            disabled={isRefreshing}
            className="gap-2"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
          <Link href="/jobs">
            <Button size="sm" className="gap-2 shadow-lg shadow-primary/20">
              <Search className="h-4 w-4" />
              Find Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatsCard
            label="Applications"
            value={stats.total_applications}
            icon={<Briefcase className="h-5 w-5 text-blue-500" />}
            color="bg-blue-500/10"
          />
          <StatsCard
            label="Pending"
            value={stats.pending_applications}
            icon={<Clock className="h-5 w-5 text-amber-500" />}
            color="bg-amber-500/10"
          />
          <StatsCard
            label="Reviewed"
            value={stats.reviewed_applications}
            icon={<Eye className="h-5 w-5 text-purple-500" />}
            color="bg-purple-500/10"
          />
          <StatsCard
            label="Successful"
            value={stats.successful_applications}
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            color="bg-emerald-500/10"
          />
          <StatsCard
            label="Saved Jobs"
            value={stats.saved_jobs_count}
            icon={<Bookmark className="h-5 w-5 text-rose-500" />}
            color="bg-rose-500/10"
          />
          <StatsCard
            label="Notifications"
            value={stats.unread_notifications}
            icon={<Bell className="h-5 w-5 text-cyan-500" />}
            color="bg-cyan-500/10"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Saved Jobs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-primary" />
              Saved Jobs
              <Badge variant="secondary" className="text-xs">
                {savedJobs.length}
              </Badge>
            </h3>
            <Link href="/dashboard/saved-jobs" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {savedJobs.length > 0 ? (
            <div className="space-y-3">
              {savedJobs.map((savedJob) => (
                <SavedJobCard
                  key={savedJob.id}
                  savedJob={savedJob}
                  onRemove={handleRemoveSavedJob}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-background/60 backdrop-blur-xl border border-border/50">
              <Bookmark className="h-8 w-8 text-muted-foreground/60 mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">No saved jobs yet</p>
              <Link href="/jobs">
                <Button variant="link" className="text-sm mt-1">
                  Browse jobs to save
                </Button>
              </Link>
            </Card>
          )}
        </div>

        {/* Recent Applications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" />
              Recent Applications
              <Badge variant="secondary" className="text-xs">
                {recentApplications.length}
              </Badge>
            </h3>
            <Link href="/dashboard/applications" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {recentApplications.length > 0 ? (
            <div className="space-y-3">
              {recentApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-background/60 backdrop-blur-xl border border-border/50">
              <Briefcase className="h-8 w-8 text-muted-foreground/60 mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">No applications yet</p>
              <Link href="/jobs">
                <Button variant="link" className="text-sm mt-1">
                  Start applying to jobs
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Rocket className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Ready to find your next AI job?</h4>
              <p className="text-sm text-muted-foreground">
                Browse thousands of AI jobs from top companies
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/jobs">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Search className="h-4 w-4" />
                Browse Jobs
              </Button>
            </Link>
            <Link href="/companies">
              <Button variant="outline" className="gap-2">
                <Building2 className="h-4 w-4" />
                View Companies
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}