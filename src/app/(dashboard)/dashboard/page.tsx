'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  LogOut,
  Home,
  Settings,
  HelpCircle,
  LifeBuoy,
  Gift,
  Rocket,
  Target,
  Brain,
  Award,
  Medal,
  Trophy,
  Crown,
  Diamond,
  Gem,
  Star,
  Heart,
  Shield,
  Lock,
  Key,
  EyeOff,
  Copy,
  Share2,
  ExternalLink,
  Download,
  Upload,
  Printer,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Menu,
  Sliders,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
  Activity as ActivityIcon,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Info,
  Calendar,
  Mail,
  Phone,
  Globe,
  MapPin as MapPinIcon,
  AtSign,
  Hash,
  Link2,
  Globe2,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { useCountry } from '@/providers/country-provider';
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatTimeAgo(date: string | Date | null | undefined, options?: { addSuffix: boolean }): string {
  if (!date) return 'Just now';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Just now';
    
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    
    if (diff < 60) return options?.addSuffix ? 'just now' : 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Just now';
  }
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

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
  profileCompletion: number;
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
  bio?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  website_url?: string | null;
  created_at: string;
  updated_at: string;
}

interface SavedJob {
  id: string;
  job_id: string;
  created_at: string;
  jobs: {
    id: string;
    title: string | null;
    company_id: string | null;
    location: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    slug: string | null;
    is_remote: boolean;
    is_featured: boolean;
    employment_type: string | null;
    companies: {
      name: string;
      logo_url: string | null;
    } | null;
  } | null;
}

interface Application {
  id: string;
  job_id: string;
  status: string;
  applied_at: string;
  jobs: {
    id: string;
    title: string | null;
    company_id: string | null;
    location: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    slug: string | null;
    is_remote: boolean;
    is_featured: boolean;
    employment_type: string | null;
    companies: {
      name: string;
      logo_url: string | null;
    } | null;
  } | null;
}

interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
  link: string | null;
  data: any;
}

interface Activity {
  id: string;
  user_id: string;
  action_type: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: any;
  created_at: string;
}

interface RecommendedJob {
  id: string;
  title: string;
  slug: string;
  company: string;
  company_id: string;
  location: string | null;
  salary: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  is_remote: boolean;
  is_featured: boolean;
  type: string | null;
  match_score: number;
}

// ============================================
// SUB-COMPONENTS
// ============================================

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
  subValue?: string;
  trend?: number;
}

function StatsCard({ label, value, icon, color, onClick, subValue, trend }: StatsCardProps) {
  return (
    <Card
      className={cn(
        "p-4 sm:p-5 bg-card/60 backdrop-blur-xl border border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl shadow-sm relative overflow-hidden group active:scale-[0.98]",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">{label}</span>
          <div className={cn(
            "p-2 rounded-xl border group-hover:scale-110 transition-transform shrink-0",
            color
          )}>
            {icon}
          </div>
        </div>
        <div className="text-2xl sm:text-3xl font-bold tracking-tight mt-2 sm:mt-3">{value}</div>
        {subValue && (
          <span className="text-[11px] sm:text-xs text-muted-foreground mt-1 sm:mt-2 block truncate">{subValue}</span>
        )}
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-0.5 text-xs mt-1",
            trend > 0 ? "text-emerald-500" : "text-rose-500"
          )}>
            {trend > 0 ? <ArrowUpRight className="h-3 w-3 shrink-0" /> : <ArrowDownRight className="h-3 w-3 shrink-0" />}
            <span className="truncate">{Math.abs(trend)}% from last month</span>
          </div>
        )}
      </div>
    </Card>
  );
}

// ============================================
// DASHBOARD CONTENT COMPONENT
// ============================================

function DashboardContent() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const { country } = useCountry();
  const supabase = createClient();

  // State
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    savedJobsCount: 0,
    applicationsCount: 0,
    pendingApplications: 0,
    reviewedApplications: 0,
    successfulApplications: 0,
    unreadNotifications: 0,
    profileCompletion: 0,
  });
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'saved' | 'applications'>('overview');
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  // ============================================
  // 🚀 FETCH DASHBOARD DATA
  // ============================================

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;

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

      // 2. 🚀 Fetch all stats with RPC
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_user_dashboard_stats', { p_user_id: user.id });

      if (statsError) throw statsError;

      // Calculate profile completion
      const fields = [
        profileData?.full_name,
        profileData?.username,
        profileData?.bio,
        profileData?.country,
        profileData?.city,
        profileData?.experience_level,
        profileData?.current_occupation,
        profileData?.linkedin_url || profileData?.github_url || profileData?.website_url,
      ];
      const filled = fields.filter(f => f && String(f).length > 0).length;
      const completion = Math.round((filled / fields.length) * 100);

      setStats({
        savedJobsCount: statsData?.saved_jobs_count || 0,
        applicationsCount: statsData?.applications_count || 0,
        pendingApplications: statsData?.pending_applications || 0,
        reviewedApplications: statsData?.reviewed_applications || 0,
        successfulApplications: statsData?.successful_applications || 0,
        unreadNotifications: statsData?.unread_notifications || 0,
        profileCompletion: completion,
      });

      // 3. 🚀 Fetch recent activity with RPC
      const { data: activityData, error: activityError } = await supabase
        .rpc('get_user_recent_activity', { 
          p_user_id: user.id,
          p_limit: 5 
        });

      if (activityError) throw activityError;
      setRecentActivity(activityData || []);

      // 4. 🚀 Fetch recommended jobs from view
      const { data: recommendedData, error: recommendedError } = await supabase
        .from('recommended_jobs')
        .select('*')
        .limit(3);

      if (recommendedError) throw recommendedError;
      
      // ✅ FIX 2: Removed hardcoded fallback - show empty state instead
      if (recommendedData && recommendedData.length > 0) {
        setRecommendedJobs(recommendedData);
      } else {
        // Don't set hardcoded jobs - let the UI show empty state
        setRecommendedJobs([]);
      }

      // 5. Fetch saved jobs
      const { data: savedJobsData, error: savedJobsError } = await supabase
        .from('saved_jobs')
        .select(`
          id,
          job_id,
          created_at,
          jobs:job_id (
            id,
            title,
            company_id,
            location,
            salary_min,
            salary_max,
            salary_currency,
            slug,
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
        .order('created_at', { ascending: false })
        .limit(5);

      if (savedJobsError) throw savedJobsError;

      const transformedSavedJobs: SavedJob[] = (savedJobsData || []).map((item: any) => {
        const jobData = item.jobs;
        return {
          id: item.id || '',
          job_id: item.job_id || '',
          created_at: item.created_at || new Date().toISOString(),
          jobs: jobData ? {
            id: jobData.id || '',
            title: jobData.title || '',
            company_id: jobData.company_id || '',
            location: jobData.location || null,
            salary_min: jobData.salary_min || null,
            salary_max: jobData.salary_max || null,
            salary_currency: jobData.salary_currency || null,
            slug: jobData.slug || null,
            is_remote: jobData.is_remote || false,
            is_featured: jobData.is_featured || false,
            employment_type: jobData.employment_type || null,
            companies: jobData.companies ? {
              name: jobData.companies.name || '',
              logo_url: jobData.companies.logo_url || null,
            } : null,
          } : null,
        };
      });
      setSavedJobs(transformedSavedJobs);

      // 6. Fetch recent applications
      const { data: applicationsData, error: applicationsError } = await supabase
        .from('applications')
        .select(`
          id,
          job_id,
          status,
          applied_at,
          jobs:job_id (
            id,
            title,
            company_id,
            location,
            salary_min,
            salary_max,
            salary_currency,
            slug,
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

      const transformedApplications: Application[] = (applicationsData || []).map((item: any) => {
        const jobData = item.jobs;
        return {
          id: item.id || '',
          job_id: item.job_id || '',
          status: item.status || 'pending',
          applied_at: item.applied_at || new Date().toISOString(),
          jobs: jobData ? {
            id: jobData.id || '',
            title: jobData.title || '',
            company_id: jobData.company_id || '',
            location: jobData.location || null,
            salary_min: jobData.salary_min || null,
            salary_max: jobData.salary_max || null,
            salary_currency: jobData.salary_currency || null,
            slug: jobData.slug || null,
            is_remote: jobData.is_remote || false,
            is_featured: jobData.is_featured || false,
            employment_type: jobData.employment_type || null,
            companies: jobData.companies ? {
              name: jobData.companies.name || '',
              logo_url: jobData.companies.logo_url || null,
            } : null,
          } : null,
        };
      });
      setRecentApplications(transformedApplications);

      // 7. Fetch notifications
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
  // HANDLE ACTIONS
  // ============================================

  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
      router.push('/');
    } catch (error) {
      console.error('Error logging out:', error);
      addError('Failed to log out');
    }
    setShowLogoutDialog(false);
  };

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

  const handleMarkNotificationRead = async (notificationId: string) => {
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

  const handleMarkAllNotificationsRead = async () => {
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

  // ============================================
  // HELPERS
  // ============================================

  const getTimeAgo = (date: string) => {
    try {
      return formatTimeAgo(date, { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      reviewed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      shortlisted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      hired: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      accepted: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    };
    return colors[status] || 'bg-muted/30 text-muted-foreground border-border/50';
  };

  const getActionIcon = (actionType: string) => {
    const icons: Record<string, React.ReactNode> = {
      saved_job: <Bookmark className="h-4 w-4" />,
      applied_job: <Briefcase className="h-4 w-4" />,
      profile_updated: <User className="h-4 w-4" />,
      course_enrolled: <Bookmark className="h-4 w-4" />,
      certificate_issued: <Award className="h-4 w-4" />,
    };
    return icons[actionType] || <Zap className="h-4 w-4" />;
  };

  const getActionLabel = (actionType: string) => {
    const labels: Record<string, string> = {
      saved_job: 'Saved a new job listing',
      applied_job: 'Submitted an application',
      profile_updated: 'Updated your profile',
      course_enrolled: 'Enrolled in a course',
      certificate_issued: 'Earned a certificate',
    };
    return labels[actionType] || actionType?.replace(/_/g, ' ') || 'Activity recorded';
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-6 sm:py-8 max-w-6xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 sm:w-64 bg-muted/40 rounded-xl" />
            <Skeleton className="h-4 w-64 sm:w-80 bg-muted/40 rounded-xl" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 sm:w-28 bg-muted/40 rounded-xl" />
            <Skeleton className="h-10 w-24 sm:w-28 bg-muted/40 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 sm:h-32 w-full bg-muted/40 rounded-2xl" />
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-72 sm:h-80 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-72 sm:h-80 w-full bg-muted/40 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-60 sm:h-64 w-full bg-muted/40 rounded-2xl" />
            <Skeleton className="h-60 sm:h-64 w-full bg-muted/40 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="relative min-h-screen pb-16 overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-primary/15 via-indigo-500/10 to-purple-500/15 blur-[120px] pointer-events-none -z-10 rounded-full" />
      <div className="absolute bottom-10 right-1/4 w-64 h-64 bg-emerald-500/10 blur-[100px] pointer-events-none -z-10 rounded-full" />

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-6xl space-y-6 sm:space-y-8">

        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/40">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>AI Engineering Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 truncate">
              Welcome back, {profile?.full_name || 'User'}! 👋
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">
              Here is what is happening with your AI training opportunities and application metrics.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap shrink-0">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsRefreshing(true);
                      fetchDashboardData();
                      addSuccess('Dashboard refreshed');
                    }}
                    disabled={isRefreshing}
                    className="gap-2 h-9 sm:h-10 text-xs sm:text-sm"
                  >
                    {isRefreshing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    <span>Refresh</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Refresh dashboard data</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Link href="/jobs" className="flex-1 sm:flex-none">
              <Button className="w-full sm:w-auto rounded-xl shadow-md shadow-primary/20 gap-2 font-medium h-9 sm:h-10 text-xs sm:text-sm">
                <Search className="h-4 w-4" />
                <span>Find Opportunities</span>
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-xl h-9 w-9 sm:h-10 sm:w-10 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => router.push('/dashboard/profile')}>
                  <User className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => router.push('/dashboard/settings')}>
                  <Settings className="h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setShowLogoutDialog(true)}
                  className="gap-2 text-rose-500 focus:text-rose-500 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatsCard
            label="Saved Jobs"
            value={stats.savedJobsCount}
            icon={<Bookmark className="h-4 w-4 text-primary" />}
            color="bg-primary/10 border-primary/20 text-primary"
            onClick={() => setActiveTab('saved')}
          />
          <StatsCard
            label="Applications"
            value={stats.applicationsCount}
            icon={<Briefcase className="h-4 w-4 text-purple-400" />}
            color="bg-purple-500/10 border-purple-500/20 text-purple-400"
            onClick={() => setActiveTab('applications')}
          />
          <StatsCard
            label="In Review"
            value={stats.pendingApplications}
            icon={<ClockIcon className="h-4 w-4 text-amber-400" />}
            color="bg-amber-500/10 border-amber-500/20 text-amber-400"
            subValue={`${stats.reviewedApplications} reviewed`}
          />
          <StatsCard
            label="Notifications"
            value={stats.unreadNotifications}
            icon={<Bell className="h-4 w-4 text-rose-400" />}
            color="bg-rose-500/10 border-rose-500/20 text-rose-400"
            subValue={stats.unreadNotifications > 0 ? 'Unread' : 'All caught up'}
          />
        </div>

        {/* Profile Completion */}
        <Card className="p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Profile Completion</p>
                <p className="text-xs text-muted-foreground">{stats.profileCompletion}% complete</p>
              </div>
            </div>
            <div className="flex-1 max-w-md hidden sm:block">
              <Progress value={stats.profileCompletion} className="h-2" />
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4">
              <span className="text-xs sm:text-sm font-semibold text-primary">
                {stats.profileCompletion < 50 ? '📝 Complete your profile' :
                  stats.profileCompletion < 80 ? '💪 Almost there!' :
                    '🎉 Great profile!'}
              </span>
              <Link href="/dashboard/profile/edit">
                <Button size="sm" variant="outline" className="gap-2 h-9 text-xs">
                  <Edit className="h-3.5 w-3.5" />
                  <span>Update</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Main Dashboard Layout */}
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Tabs */}
            <div className="flex p-1.5 bg-muted/40 backdrop-blur-md rounded-2xl border border-border/50 w-full sm:w-fit overflow-x-auto">
              {(['overview', 'saved', 'applications'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all duration-200 whitespace-nowrap text-center',
                    activeTab === tab
                      ? 'bg-background text-foreground shadow-sm border border-border/60'
                      : 'hover:text-foreground text-muted-foreground'
                  )}
                >
                  {tab === 'overview' ? 'Activity' : tab}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">

                {/* Recent Activity */}
                <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
                    <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
                      <ActivityIcon className="h-4 w-4 text-primary" />
                      Recent Activity
                    </h3>
                    <span className="text-xs text-muted-foreground">Past 7 days</span>
                  </div>

                  {recentActivity.length > 0 ? (
                    <div className="space-y-4">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3.5 pb-4 border-b border-border/30 last:border-0 last:pb-0">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                            {getActionIcon(activity.action_type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{getActionLabel(activity.action_type)}</p>
                            <span className="text-[11px] text-muted-foreground">
                              {getTimeAgo(activity.created_at)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <div className="w-12 h-12 rounded-2xl bg-muted/30 border border-border/40 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                        <ActivityIcon className="h-6 w-6 opacity-60" />
                      </div>
                      <p className="text-sm font-semibold">No recent activity</p>
                      <p className="text-xs text-muted-foreground mt-1">Explore job postings to populate your log.</p>
                    </div>
                  )}
                </Card>

                {/* Recommended Jobs */}
                <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl">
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
                    {recommendedJobs.length > 0 ? (
                      recommendedJobs.map((job) => (
                        <div key={job.id} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-sm truncate">{job.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                {job.company} • {job.is_remote ? 'Remote' : job.location || 'On-site'}
                              </p>
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <p className="text-xs font-semibold text-primary">{job.salary}</p>
                                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                                  {job.match_score}% Match
                                </Badge>
                                {job.is_featured && (
                                  <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                                    Featured
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                            <Link href={`/jobs/${job.slug}`} className="flex-1 sm:flex-none">
                              <Button size="sm" className="w-full sm:w-auto rounded-xl h-8 text-xs gap-1">
                                <Eye className="h-3.5 w-3.5" /> View
                              </Button>
                            </Link>
                            <Link href={`/jobs/${job.slug}`} className="flex-1 sm:flex-none">
                              <Button size="sm" variant="outline" className="w-full sm:w-auto rounded-xl h-8 text-xs gap-1 border-border/60">
                                <Briefcase className="h-3.5 w-3.5" /> Apply
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <Rocket className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                        <p className="text-sm text-muted-foreground">No recommended jobs at the moment</p>
                        <Link href="/jobs">
                          <Button size="sm" variant="outline" className="mt-3">
                            Browse all jobs
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Saved Jobs Tab */}
            {activeTab === 'saved' && (
              <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl animate-in fade-in-50 duration-300">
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
                    {savedJobs.map((savedJob) => {
                      const job = savedJob.jobs;
                      const company = job?.companies;
                      return (
                        <div key={savedJob.id} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-sm truncate">{job?.title || 'Untitled Role'}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                {company?.name || 'Company'} • {job?.is_remote ? 'Remote' : job?.location || 'On-site'}
                              </p>
                              <p className="text-xs text-primary font-medium mt-1.5">
                                {job?.salary_min && job?.salary_max 
                                  ? `${job.salary_currency || '$'}${job.salary_min.toLocaleString()} - ${job.salary_currency || '$'}${job.salary_max.toLocaleString()}`
                                  : 'Salary not listed'}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveSavedJob(savedJob.id)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-xl shrink-0"
                              aria-label="Remove saved job"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/30">
                            {job?.slug && (
                              <Link href={`/jobs/${job.slug}`} className="flex-1 sm:flex-none">
                                <Button size="sm" className="w-full sm:w-auto rounded-xl h-8 text-xs gap-1">
                                  <Eye className="h-3.5 w-3.5" /> View Role
                                </Button>
                              </Link>
                            )}
                            {/* ✅ FIX 3: Apply button now navigates to job page */}
                            {job?.slug && (
                              <Link href={`/jobs/${job.slug}`} className="flex-1 sm:flex-none">
                                <Button size="sm" variant="outline" className="w-full sm:w-auto rounded-xl h-8 text-xs gap-1 border-border/60">
                                  <Briefcase className="h-3.5 w-3.5" /> Apply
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
                      <Bookmark className="h-6 w-6 opacity-60" />
                    </div>
                    <p className="text-sm font-semibold">No saved jobs yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Bookmark roles during search to review them here.</p>
                    <Link href="/jobs">
                      <Button size="sm" className="mt-3 gap-1">
                        <Search className="h-3.5 w-3.5" /> Browse Jobs
                      </Button>
                    </Link>
                  </div>
                )}
              </Card>
            )}

            {/* Applications Tab */}
            {activeTab === 'applications' && (
              <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl animate-in fade-in-50 duration-300">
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
                      const job = app.jobs;
                      const company = job?.companies;
                      const status = app.status || 'pending';
                      return (
                        <div key={app.id} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-all duration-200">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-sm truncate">{job?.title || 'Position'}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                {company?.name || 'Company'} • {job?.is_remote ? 'Remote' : job?.location || 'On-site'}
                              </p>

                              <div className="flex items-center gap-2.5 mt-2.5 flex-wrap">
                                <Badge className={cn('text-[10px] px-2.5 py-0.5 font-semibold rounded-lg', getStatusColor(status))}>
                                  {status.toUpperCase()}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground">
                                  Applied {getTimeAgo(app.applied_at)}
                                </span>
                              </div>
                            </div>

                            {job?.slug && (
                              <Link href={`/jobs/${job.slug}`} className="w-full sm:w-auto">
                                <Button size="sm" variant="outline" className="w-full sm:w-auto rounded-xl h-8 text-xs border-border/60 gap-1">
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

          {/* Right Column - Sidebar */}
          <div className="space-y-6">

            {/* Profile Card */}
            <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl text-center relative overflow-hidden">
              <div className="relative inline-block mb-2">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary/30 to-purple-500/30 border border-primary/30 flex items-center justify-center text-2xl font-bold text-primary mx-auto shadow-inner">
                  {getInitials(profile?.full_name || 'U')}
                </div>
                {profile?.is_verified && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-background flex items-center justify-center">
                    <Check className="h-2.5 w-2.5 text-white" />
                  </div>
                )}
              </div>

              <h3 className="font-bold text-base truncate">{profile?.full_name || 'User Profile'}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">@{profile?.username || 'user'}</p>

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
                    <User className="h-3.5 w-3.5" /> View
                  </Button>
                </Link>
                <Link href="/dashboard/profile/edit">
                  <Button size="sm" className="w-full rounded-xl text-xs gap-1">
                    <Edit className="h-3.5 w-3.5" /> Edit
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Quick Shortcuts</h4>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/jobs" className="block">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Search className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">Search</span>
                  </Button>
                </Link>
                <button onClick={() => setActiveTab('saved')} className="w-full text-left">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Bookmark className="h-3.5 w-3.5 text-amber-400 shrink-0" /> <span className="truncate">Saved</span>
                  </Button>
                </button>
                <button onClick={() => setActiveTab('applications')} className="w-full text-left">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Briefcase className="h-3.5 w-3.5 text-purple-400 shrink-0" /> <span className="truncate">Applications</span>
                  </Button>
                </button>
                <Link href="/dashboard/talent-pool" className="block">
                  <Button variant="outline" className="w-full justify-start rounded-xl border-border/50 hover:bg-muted/50 text-xs h-10 gap-2">
                    <Users className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> <span className="truncate">Talent Pool</span>
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-5 sm:p-6 bg-background/60 backdrop-blur-xl border border-border/50 shadow-lg rounded-2xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/30">
                <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-rose-400" /> Notifications
                </h4>
                {notifications.length > 0 && (
                  <button
                    onClick={handleMarkAllNotificationsRead}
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
                        <p className="font-semibold text-foreground leading-snug truncate">{n.title}</p>
                        <button
                          onClick={() => handleMarkNotificationRead(n.id)}
                          className="text-muted-foreground hover:text-foreground shrink-0 p-1"
                          aria-label="Mark notification as read"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-muted-foreground text-[11px] line-clamp-2">{n.message}</p>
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

            {/* Talent Pool Status */}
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
                  <span>{profile?.opt_in_talent_pool ? 'Manage Settings' : 'Opt In Now'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>

          </div>
        </div>

        {/* Bottom Stats */}
        {stats.successfulApplications > 0 && (
          <Card className="p-4 bg-gradient-to-r from-emerald-500/5 via-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Award className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Success Rate</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.applicationsCount > 0
                      ? `${Math.round((stats.successfulApplications / stats.applicationsCount) * 100)}% of your applications were successful`
                      : 'Start applying to see your success rate'}
                  </p>
                </div>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 w-fit">
                {stats.successfulApplications} successful
              </Badge>
            </div>
          </Card>
        )}
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="w-[95vw] max-w-lg rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5 text-amber-500" />
              Logout?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to log out of your account?
              <br />
              <span className="text-muted-foreground text-sm">
                You'll need to sign in again to access your dashboard.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="w-full sm:w-auto bg-amber-500 text-white hover:bg-amber-600 rounded-xl"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ============================================
// ✅ FIX 4: MAIN EXPORT WITH ERROR BOUNDARY
// ============================================

export default function DashboardPage() {
  return (
    <ErrorBoundary 
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Dashboard error:', error);
        // Send to Sentry or other error tracking in production
        if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
          // Send to your error tracking service
          // Example: Sentry.captureException(error, { extra: { component: 'DashboardPage', errorInfo } });
        }
      }}
      onReset={() => {
        // Refresh the page to reset state
        window.location.reload();
      }}
    >
      <DashboardContent />
    </ErrorBoundary>
  );
}