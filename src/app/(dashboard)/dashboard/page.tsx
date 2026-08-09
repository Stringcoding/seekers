'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Briefcase,
  Bookmark,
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
  Clock as ClockIcon,
  Zap,
  Check,
  Target,
  Award,
  Users,
  LogOut,
  Settings,
  MoreVertical,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Rocket,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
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
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatTimeAgo(
  date: string | Date | null | undefined,
  options?: { addSuffix: boolean }
): string {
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

    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Just now';
  }
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';

  return name
    .split(' ')
    .map((word) => word[0])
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
// STATS CARD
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

function StatsCard({
  label,
  value,
  icon,
  color,
  onClick,
  subValue,
  trend,
}: StatsCardProps) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border/50',
        'bg-card/60 backdrop-blur-xl p-4 sm:p-5',
        'shadow-sm transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg',
        onClick && 'cursor-pointer active:scale-[0.98]'
      )}
      onClick={onClick}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-2xl transition-transform duration-700 group-hover:scale-150" />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">
              {label}
            </p>

            <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {value}
            </p>

            {subValue && (
              <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">
                {subValue}
              </p>
            )}
          </div>

          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110',
              color
            )}
          >
            {icon}
          </div>
        </div>

        {trend !== undefined && (
          <div
            className={cn(
              'mt-2 flex items-center gap-1 text-[11px]',
              trend > 0 ? 'text-emerald-500' : 'text-rose-500'
            )}
          >
            {trend > 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}

            <span>{Math.abs(trend)}% from last month</span>
          </div>
        )}
      </div>
    </Card>
  );
}

// ============================================
// SECTION HEADER
// ============================================

function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold tracking-tight sm:text-base">
            {title}
          </h3>

          {description && (
            <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
              {description}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}

// ============================================
// DASHBOARD CONTENT
// ============================================

function DashboardContent() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();

  /*
   * IMPORTANT:
   * Keep one Supabase client for the lifetime of this component.
   * Creating createClient() directly during every render can make
   * callbacks/effects unstable.
   */
  const supabaseRef = useRef(createClient());
  const supabase = supabaseRef.current;

  const dashboardRef = useRef<HTMLDivElement>(null);

  // Prevent overlapping refreshes.
  const refreshInProgressRef = useRef(false);

  // Prevent showing "Dashboard refreshed" repeatedly from automatic refreshes.
  const mountedRef = useRef(false);

  // ============================================
  // STATE
  // ============================================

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
  const [recentApplications, setRecentApplications] = useState<Application[]>(
    []
  );
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'saved' | 'applications'
  >('overview');

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  // ============================================
  // FETCH SAVED JOBS ONLY
  // ============================================

  const fetchSavedJobs = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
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

      if (error) {
        console.error('Error fetching saved jobs:', error);
        return;
      }

      const transformedSavedJobs: SavedJob[] = (data || []).map(
        (item: any) => {
          const jobData = item.jobs;

          return {
            id: item.id || '',
            job_id: item.job_id || '',
            created_at:
              item.created_at || new Date().toISOString(),
            jobs: jobData
              ? {
                  id: jobData.id || '',
                  title: jobData.title || '',
                  company_id: jobData.company_id || '',
                  location: jobData.location || null,
                  salary_min: jobData.salary_min ?? null,
                  salary_max: jobData.salary_max ?? null,
                  salary_currency:
                    jobData.salary_currency || null,
                  slug: jobData.slug || null,
                  is_remote: jobData.is_remote || false,
                  is_featured: jobData.is_featured || false,
                  employment_type:
                    jobData.employment_type || null,
                  companies: jobData.companies
                    ? {
                        name: jobData.companies.name || '',
                        logo_url:
                          jobData.companies.logo_url || null,
                      }
                    : null,
                }
              : null,
          };
        }
      );

      setSavedJobs(transformedSavedJobs);

      /*
       * Do not depend exclusively on the RPC for saved-job count.
       *
       * The actual saved_jobs table is the source of truth for the
       * saved jobs displayed on this dashboard.
       */
      const { count, error: countError } = await supabase
        .from('saved_jobs')
        .select('id', {
          count: 'exact',
          head: true,
        })
        .eq('user_id', user.id);

      if (!countError) {
        setStats((prev) => ({
          ...prev,
          savedJobsCount: count || 0,
        }));
      } else {
        /*
         * If count query fails, the list is still correct.
         * Keep the current count instead of destroying it.
         */
        console.warn(
          'Could not fetch saved jobs count:',
          countError
        );
      }
    } catch (error) {
      console.error('Unexpected saved jobs error:', error);
    }
  }, [user, supabase]);

  // ============================================
  // FETCH DASHBOARD DATA
  // ============================================

  const fetchDashboardData = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!user) return;

      /*
       * Prevent multiple simultaneous full dashboard requests.
       */
      if (refreshInProgressRef.current) return;

      refreshInProgressRef.current = true;

      const silent = options?.silent ?? false;

      if (!silent) {
        setIsLoading(true);
      }

      try {
        // ======================================
        // 1. PROFILE
        // ======================================

        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;

        setProfile(profileData);

        // ======================================
        // 2. DASHBOARD STATS
        // ======================================

        const {
          data: statsData,
          error: statsError,
        } = await supabase.rpc(
          'get_user_dashboard_stats',
          {
            p_user_id: user.id,
          }
        );

        if (statsError) {
          console.warn(
            'Dashboard stats RPC failed:',
            statsError
          );
        }

        // ======================================
        // PROFILE COMPLETION
        // ======================================

        const fields = [
          profileData?.full_name,
          profileData?.username,
          profileData?.bio,
          profileData?.country,
          profileData?.city,
          profileData?.experience_level,
          profileData?.current_occupation,
          profileData?.linkedin_url ||
            profileData?.github_url ||
            profileData?.website_url,
        ];

        const filled = fields.filter(
          (field) =>
            field !== null &&
            field !== undefined &&
            String(field).trim().length > 0
        ).length;

        const completion = Math.round(
          (filled / fields.length) * 100
        );

        setStats((prev) => ({
          ...prev,
          applicationsCount:
            statsData?.applications_count ??
            prev.applicationsCount,
          pendingApplications:
            statsData?.pending_applications ??
            prev.pendingApplications,
          reviewedApplications:
            statsData?.reviewed_applications ??
            prev.reviewedApplications,
          successfulApplications:
            statsData?.successful_applications ??
            prev.successfulApplications,
          unreadNotifications:
            statsData?.unread_notifications ??
            prev.unreadNotifications,
          profileCompletion: completion,
        }));

        // ======================================
        // 3. RECENT ACTIVITY
        // ======================================

        const {
          data: activityData,
          error: activityError,
        } = await supabase.rpc(
          'get_user_recent_activity',
          {
            p_user_id: user.id,
            p_limit: 5,
          }
        );

        if (activityError) {
          console.warn(
            'Recent activity RPC failed:',
            activityError
          );
        }

        setRecentActivity(activityData || []);

        // ======================================
        // 4. RECOMMENDED JOBS
        // ======================================

        const {
          data: recommendedData,
          error: recommendedError,
        } = await supabase
          .from('recommended_jobs')
          .select('*')
          .limit(3);

        if (recommendedError) {
          console.warn(
            'Recommended jobs query failed:',
            recommendedError
          );
        }

        setRecommendedJobs(recommendedData || []);

        // ======================================
        // 5. SAVED JOBS
        // ======================================
        //
        // This is intentionally fetched independently.
        // It guarantees the dashboard list and count are synced
        // with saved_jobs even if the stats RPC is stale.
        //
        await fetchSavedJobs();

        // ======================================
        // 6. APPLICATIONS
        // ======================================

        const {
          data: applicationsData,
          error: applicationsError,
        } = await supabase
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

        if (applicationsError) {
          console.warn(
            'Applications query failed:',
            applicationsError
          );
        }

        const transformedApplications: Application[] = (
          applicationsData || []
        ).map((item: any) => {
          const jobData = item.jobs;

          return {
            id: item.id || '',
            job_id: item.job_id || '',
            status: item.status || 'pending',
            applied_at:
              item.applied_at ||
              new Date().toISOString(),
            jobs: jobData
              ? {
                  id: jobData.id || '',
                  title: jobData.title || '',
                  company_id:
                    jobData.company_id || '',
                  location:
                    jobData.location || null,
                  salary_min:
                    jobData.salary_min ?? null,
                  salary_max:
                    jobData.salary_max ?? null,
                  salary_currency:
                    jobData.salary_currency || null,
                  slug: jobData.slug || null,
                  is_remote:
                    jobData.is_remote || false,
                  is_featured:
                    jobData.is_featured || false,
                  employment_type:
                    jobData.employment_type || null,
                  companies: jobData.companies
                    ? {
                        name:
                          jobData.companies.name ||
                          '',
                        logo_url:
                          jobData.companies
                            .logo_url || null,
                      }
                    : null,
                }
              : null,
          };
        });

        setRecentApplications(
          transformedApplications
        );

        // ======================================
        // 7. NOTIFICATIONS
        // ======================================

        const {
          data: notificationsData,
          error: notificationsError,
        } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_read', false)
          .order('created_at', {
            ascending: false,
          })
          .limit(10);

        if (notificationsError) {
          console.warn(
            'Notifications query failed:',
            notificationsError
          );
        }

        setNotifications(
          notificationsData || []
        );
      } catch (error: any) {
        console.error(
          'Error fetching dashboard data:',
          error
        );

        if (!silent) {
          addError(
            'Failed to load dashboard data'
          );
        }
      } finally {
        refreshInProgressRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      user,
      supabase,
      fetchSavedJobs,
      addError,
    ]
  );

  // ============================================
  // INITIAL FETCH
  // ============================================

  useEffect(() => {
    if (!user) return;

    fetchDashboardData();

    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, [user, fetchDashboardData]);

  // ============================================
  // REALTIME SAVED JOB SYNC
  // ============================================
  //
  // This is the most important fix.
  //
  // Whenever the user saves/removes a job from another page,
  // Supabase sends INSERT/DELETE events for saved_jobs.
  //
  // The dashboard then:
  // 1. Refreshes the saved-job list.
  // 2. Refreshes the exact saved-job count.
  //
  // No page reload is required.
  //

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`dashboard-saved-jobs-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'saved_jobs',
          filter: `user_id=eq.${user.id}`,
        },
        async (payload) => {
          console.log(
            'Saved job realtime change:',
            payload.eventType
          );

          /*
           * Small delay allows the database transaction to settle
           * before the follow-up SELECT.
           */
          await new Promise((resolve) =>
            setTimeout(resolve, 150)
          );

          await fetchSavedJobs();

          /*
           * Also refresh the RPC-backed stats because another
           * part of the dashboard may depend on it.
           */
          const {
            data: statsData,
            error: statsError,
          } = await supabase.rpc(
            'get_user_dashboard_stats',
            {
              p_user_id: user.id,
            }
          );

          if (!statsError && statsData) {
            setStats((prev) => ({
              ...prev,
              applicationsCount:
                statsData.applications_count ??
                prev.applicationsCount,
              pendingApplications:
                statsData.pending_applications ??
                prev.pendingApplications,
              reviewedApplications:
                statsData.reviewed_applications ??
                prev.reviewedApplications,
              successfulApplications:
                statsData.successful_applications ??
                prev.successfulApplications,
              unreadNotifications:
                statsData.unread_notifications ??
                prev.unreadNotifications,
            }));
          }
        }
      )
      .subscribe((status) => {
        console.log(
          'Saved jobs realtime status:',
          status
        );
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase, fetchSavedJobs]);

  // ============================================
  // VISIBILITY REFRESH
  // ============================================
  //
  // This handles cases where Realtime is temporarily unavailable,
  // such as mobile browser backgrounding, connection changes,
  // sleeping tabs, etc.
  //

  useEffect(() => {
    if (!user) return;

    let refreshTimeout: ReturnType<
      typeof setTimeout
    > | null = null;

    const scheduleRefresh = () => {
      if (refreshTimeout) {
        clearTimeout(refreshTimeout);
      }

      refreshTimeout = setTimeout(() => {
        fetchDashboardData({
          silent: true,
        });
      }, 300);
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible'
      ) {
        scheduleRefresh();
      }
    };

    const handleFocus = () => {
      scheduleRefresh();
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );

    window.addEventListener(
      'focus',
      handleFocus
    );

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );

      window.removeEventListener(
        'focus',
        handleFocus
      );

      if (refreshTimeout) {
        clearTimeout(refreshTimeout);
      }
    };
  }, [user, fetchDashboardData]);

  // ============================================
  // ACTIONS
  // ============================================

  const handleLogout = async () => {
    try {
      await signOut();

      addSuccess('Logged out successfully');

      router.push('/');
    } catch (error) {
      console.error(
        'Error logging out:',
        error
      );

      addError('Failed to log out');
    }

    setShowLogoutDialog(false);
  };

  const handleRemoveSavedJob = async (
    savedJobId: string
  ) => {
    try {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('id', savedJobId)
        .eq('user_id', user?.id);

      if (error) throw error;

      /*
       * Optimistic UI update.
       * The Realtime DELETE event will also arrive and
       * call fetchSavedJobs(), keeping everything in sync.
       */
      setSavedJobs((prev) =>
        prev.filter(
          (job) => job.id !== savedJobId
        )
      );

      setStats((prev) => ({
        ...prev,
        savedJobsCount: Math.max(
          0,
          prev.savedJobsCount - 1
        ),
      }));

      addSuccess(
        'Job removed from saved list'
      );
    } catch (error: any) {
      console.error(
        'Error removing saved job:',
        error
      );

      addError(
        'Failed to remove saved job'
      );
    }
  };

  const handleMarkNotificationRead = async (
    notificationId: string
  ) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('id', notificationId)
        .eq('user_id', user?.id);

      if (error) throw error;

      setNotifications((prev) =>
        prev.filter(
          (notification) =>
            notification.id !== notificationId
        )
      );

      setStats((prev) => ({
        ...prev,
        unreadNotifications: Math.max(
          0,
          prev.unreadNotifications - 1
        ),
      }));
    } catch (error: any) {
      console.error(
        'Error marking notification as read:',
        error
      );
    }
  };

  const handleMarkAllNotificationsRead =
    async () => {
      if (notifications.length === 0) return;

      try {
        const notificationIds =
          notifications.map(
            (notification) =>
              notification.id
          );

        const { error } = await supabase
          .from('notifications')
          .update({
            is_read: true,
            read_at:
              new Date().toISOString(),
          })
          .in(
            'id',
            notificationIds
          )
          .eq(
            'user_id',
            user?.id
          );

        if (error) throw error;

        setNotifications([]);

        setStats((prev) => ({
          ...prev,
          unreadNotifications: 0,
        }));

        addSuccess(
          'All notifications marked as read'
        );
      } catch (error: any) {
        console.error(
          'Error marking all notifications as read:',
          error
        );

        addError(
          'Failed to mark notifications as read'
        );
      }
    };

  // ============================================
  // HELPERS
  // ============================================

  const getTimeAgo = (date: string) => {
    try {
      return formatTimeAgo(date, {
        addSuffix: true,
      });
    } catch {
      return 'Unknown';
    }
  };

  const getStatusColor = (
    status: string
  ) => {
    const colors: Record<
      string,
      string
    > = {
      pending:
        'bg-amber-500/10 text-amber-400 border-amber-500/20',
      reviewed:
        'bg-blue-500/10 text-blue-400 border-blue-500/20',
      shortlisted:
        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      rejected:
        'bg-rose-500/10 text-rose-400 border-rose-500/20',
      hired:
        'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      accepted:
        'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    };

    return (
      colors[status] ||
      'bg-muted/30 text-muted-foreground border-border/50'
    );
  };

  const getActionIcon = (
    actionType: string
  ) => {
    const icons: Record<
      string,
      React.ReactNode
    > = {
      saved_job: (
        <Bookmark className="h-4 w-4" />
      ),
      applied_job: (
        <Briefcase className="h-4 w-4" />
      ),
      profile_updated: (
        <User className="h-4 w-4" />
      ),
      course_enrolled: (
        <Bookmark className="h-4 w-4" />
      ),
      certificate_issued: (
        <Award className="h-4 w-4" />
      ),
    };

    return (
      icons[actionType] || (
        <Zap className="h-4 w-4" />
      )
    );
  };

  const getActionLabel = (
    actionType: string
  ) => {
    const labels: Record<
      string,
      string
    > = {
      saved_job:
        'Saved a new job listing',
      applied_job:
        'Submitted an application',
      profile_updated:
        'Updated your profile',
      course_enrolled:
        'Enrolled in a course',
      certificate_issued:
        'Earned a certificate',
    };

    return (
      labels[actionType] ||
      actionType?.replace(
        /_/g,
        ' '
      ) ||
      'Activity recorded'
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (
    isLoading ||
    authLoading
  ) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          <div className="space-y-4">
            <Skeleton className="h-5 w-32 rounded-full bg-muted/40" />
            <Skeleton className="h-9 w-64 rounded-xl bg-muted/40 sm:h-11 sm:w-96" />
            <Skeleton className="h-4 w-full max-w-xl rounded-xl bg-muted/40" />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {[...Array(4)].map(
              (_, index) => (
                <Skeleton
                  key={index}
                  className="h-32 rounded-2xl bg-muted/40"
                />
              )
            )}
          </div>

          <Skeleton className="h-36 w-full rounded-2xl bg-muted/40" />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Skeleton className="h-20 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-80 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-80 w-full rounded-2xl bg-muted/40" />
            </div>

            <div className="space-y-6">
              <Skeleton className="h-72 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-52 w-full rounded-2xl bg-muted/40" />
              <Skeleton className="h-64 w-full rounded-2xl bg-muted/40" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div
      ref={dashboardRef}
      className="relative min-h-screen overflow-hidden pb-16"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[90%] -translate-x-1/2 rounded-full bg-gradient-to-br from-primary/10 via-indigo-500/5 to-purple-500/10 blur-[120px]" />

      <div className="pointer-events-none absolute bottom-40 right-0 -z-10 h-72 w-72 rounded-full bg-emerald-500/5 blur-[100px]" />

      <div className="container mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">

        {/* HEADER */}
        <header className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-primary sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                AI Engineering Hub
              </div>

              <h1 className="max-w-3xl text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                Welcome back,{' '}
                <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-500 bg-clip-text text-transparent">
                  {profile?.full_name ||
                    'User'}
                </span>{' '}
                👋
              </h1>

              <p className="mt-2 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
                Track your opportunities,
                applications, profile progress,
                and AI career activity from one
                place.
              </p>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsRefreshing(true);
                        fetchDashboardData();
                        addSuccess(
                          'Dashboard refreshed'
                        );
                      }}
                      disabled={isRefreshing}
                      className="h-10 flex-1 gap-2 rounded-xl px-3 sm:flex-none"
                    >
                      {isRefreshing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}

                      <span className="hidden sm:inline">
                        Refresh
                      </span>
                    </Button>
                  </TooltipTrigger>

                  <TooltipContent>
                    Refresh dashboard data
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Link
                href="/jobs"
                className="flex-1 sm:flex-none"
              >
                <Button className="h-10 w-full gap-2 rounded-xl px-4 shadow-lg shadow-primary/20 sm:w-auto">
                  <Search className="h-4 w-4" />
                  <span>
                    Find Opportunities
                  </span>
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 shrink-0 rounded-xl"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-52 rounded-xl"
                >
                  <DropdownMenuLabel>
                    Account
                  </DropdownMenuLabel>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-lg"
                    onClick={() =>
                      router.push(
                        '/dashboard/profile'
                      )
                    }
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-lg"
                    onClick={() =>
                      router.push(
                        '/dashboard/settings'
                      )
                    }
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() =>
                      setShowLogoutDialog(
                        true
                      )
                    }
                    className="cursor-pointer gap-2 rounded-lg text-rose-500 focus:text-rose-500"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* STATS */}
        <section className="mb-6 sm:mb-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <StatsCard
              label="Saved Jobs"
              value={
                stats.savedJobsCount
              }
              icon={
                <Bookmark className="h-4 w-4 text-primary" />
              }
              color="border-primary/20 bg-primary/10 text-primary"
              onClick={() =>
                setActiveTab('saved')
              }
            />

            <StatsCard
              label="Applications"
              value={
                stats.applicationsCount
              }
              icon={
                <Briefcase className="h-4 w-4 text-purple-400" />
              }
              color="border-purple-500/20 bg-purple-500/10 text-purple-400"
              onClick={() =>
                setActiveTab(
                  'applications'
                )
              }
            />

            <StatsCard
              label="In Review"
              value={
                stats.pendingApplications
              }
              icon={
                <ClockIcon className="h-4 w-4 text-amber-400" />
              }
              color="border-amber-500/20 bg-amber-500/10 text-amber-400"
              subValue={`${stats.reviewedApplications} reviewed`}
            />

            <StatsCard
              label="Notifications"
              value={
                stats.unreadNotifications
              }
              icon={
                <Bell className="h-4 w-4 text-rose-400" />
              }
              color="border-rose-500/20 bg-rose-500/10 text-rose-400"
              subValue={
                stats.unreadNotifications >
                0
                  ? 'Unread'
                  : 'All caught up'
              }
            />
          </div>
        </section>

        {/* PROFILE PROGRESS */}
        <section className="mb-6 sm:mb-8">
          <Card className="relative overflow-hidden rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-background/60 to-purple-500/5 p-5 shadow-sm backdrop-blur-xl sm:p-6">
            <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary sm:h-12 sm:w-12">
                  <Target className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold sm:text-base">
                      Profile Completion
                    </h2>

                    <Badge
                      variant="outline"
                      className="hidden border-primary/20 bg-primary/5 text-[10px] text-primary sm:inline-flex"
                    >
                      {stats.profileCompletion}%
                    </Badge>
                  </div>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Complete your profile to
                    improve your visibility to
                    employers.
                  </p>
                </div>
              </div>

              <div className="flex-1 lg:px-4">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">
                    Profile strength
                  </span>

                  <span className="font-semibold text-primary">
                    {stats.profileCompletion}%
                  </span>
                </div>

                <Progress
                  value={
                    stats.profileCompletion
                  }
                  className="h-2"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:justify-end">
                <span className="text-xs font-medium text-primary">
                  {stats.profileCompletion <
                  50
                    ? '📝 Complete your profile'
                    : stats.profileCompletion <
                      80
                    ? '💪 Almost there!'
                    : '🎉 Great profile!'}
                </span>

                <Link href="/dashboard/profile/edit">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 w-full gap-2 rounded-xl sm:w-auto"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Update Profile
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </section>

        {/* MAIN WORKSPACE */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">

          {/* PRIMARY CONTENT */}
          <main className="min-w-0 space-y-6">

            {/* Tabs */}
            <div className="sticky top-2 z-20">
              <div className="flex w-full overflow-x-auto rounded-2xl border border-border/50 bg-background/80 p-1.5 shadow-sm backdrop-blur-xl sm:w-fit">
                {(
                  [
                    'overview',
                    'saved',
                    'applications',
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab)
                    }
                    className={cn(
                      'min-w-[110px] rounded-xl px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide transition-all sm:min-w-[125px]',
                      activeTab === tab
                        ? 'border border-border/60 bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                    )}
                  >
                    {tab ===
                    'overview'
                      ? 'Activity'
                      : tab}
                  </button>
                ))}
              </div>
            </div>

            {/* OVERVIEW */}
            {activeTab ===
              'overview' && (
              <div className="space-y-6">

                {/* Activity */}
                <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                  <SectionHeader
                    icon={
                      <Activity className="h-4 w-4" />
                    }
                    title="Recent Activity"
                    description="Your latest activity across the platform"
                    action={
                      <span className="hidden text-[11px] text-muted-foreground sm:block">
                        Past 7 days
                      </span>
                    }
                  />

                  <div className="pt-5">
                    {recentActivity.length >
                    0 ? (
                      <div className="relative space-y-0">
                        <div className="absolute bottom-6 left-4 top-6 w-px bg-border/50" />

                        {recentActivity.map(
                          (
                            activity,
                            index
                          ) => (
                            <div
                              key={
                                activity.id
                              }
                              className="relative flex gap-4 pb-5 last:pb-0"
                            >
                              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                                {getActionIcon(
                                  activity.action_type
                                )}
                              </div>

                              <div className="min-w-0 flex-1 pt-0.5">
                                <p className="text-sm font-semibold">
                                  {getActionLabel(
                                    activity.action_type
                                  )}
                                </p>

                                <p className="mt-1 text-[11px] text-muted-foreground">
                                  {getTimeAgo(
                                    activity.created_at
                                  )}
                                </p>
                              </div>

                              {index ===
                                0 && (
                                <Badge
                                  variant="outline"
                                  className="hidden h-6 shrink-0 border-primary/20 bg-primary/5 text-[9px] text-primary sm:flex"
                                >
                                  Latest
                                </Badge>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-5 py-10 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-muted/30 text-muted-foreground">
                          <Activity className="h-6 w-6 opacity-60" />
                        </div>

                        <p className="text-sm font-semibold">
                          No recent activity
                        </p>

                        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                          Explore job postings
                          and interact with
                          opportunities to
                          populate your
                          activity.
                        </p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Recommended */}
                <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                  <SectionHeader
                    icon={
                      <Sparkles className="h-4 w-4 text-purple-400" />
                    }
                    title="Recommended AI Roles"
                    description="Opportunities selected for your profile"
                    action={
                      <Link
                        href="/jobs"
                        className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <span className="hidden sm:inline">
                          View all
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />

                  <div className="grid gap-3 pt-5">
                    {recommendedJobs.length >
                    0 ? (
                      recommendedJobs.map(
                        (job) => (
                          <div
                            key={job.id}
                            className="group rounded-2xl border border-border/40 bg-muted/10 p-4 transition-all duration-300 hover:border-primary/30 hover:bg-muted/20 hover:shadow-sm sm:p-5"
                          >
                            <div className="flex gap-4">
                              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary sm:flex">
                                <Briefcase className="h-5 w-5" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                  <div className="min-w-0">
                                    <h4 className="truncate text-sm font-bold sm:text-base">
                                      {job.title}
                                    </h4>

                                    <p className="mt-1 truncate text-xs text-muted-foreground">
                                      {job.company}
                                      {' • '}
                                      {job.is_remote
                                        ? 'Remote'
                                        : job.location ||
                                          'On-site'}
                                    </p>
                                  </div>

                                  <Badge className="w-fit border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-400">
                                    {
                                      job.match_score
                                    }
                                    % Match
                                  </Badge>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  {job.salary && (
                                    <span className="text-xs font-semibold text-primary">
                                      {
                                        job.salary
                                      }
                                    </span>
                                  )}

                                  {job.is_featured && (
                                    <Badge className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-400">
                                      Featured
                                    </Badge>
                                  )}

                                  {job.type && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px]"
                                    >
                                      {
                                        job.type
                                      }
                                    </Badge>
                                  )}
                                </div>

                                <div className="mt-4 flex gap-2 border-t border-border/30 pt-3">
                                  <Link
                                    href={`/jobs/${job.slug}`}
                                    className="flex-1 sm:flex-none"
                                  >
                                    <Button
                                      size="sm"
                                      className="h-9 w-full gap-1.5 rounded-xl text-xs sm:w-auto"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      View
                                    </Button>
                                  </Link>

                                  <Link
                                    href={`/jobs/${job.slug}`}
                                    className="flex-1 sm:flex-none"
                                  >
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-9 w-full gap-1.5 rounded-xl border-border/60 text-xs sm:w-auto"
                                    >
                                      <Briefcase className="h-3.5 w-3.5" />
                                      Apply
                                    </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-5 py-10 text-center">
                        <Rocket className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />

                        <p className="text-sm font-semibold">
                          No recommendations
                          yet
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          Browse available
                          roles while we
                          find suitable
                          opportunities
                          for you.
                        </p>

                        <Link href="/jobs">
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-4 rounded-xl"
                          >
                            Browse Jobs
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* SAVED JOBS */}
            {activeTab === 'saved' && (
              <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                <SectionHeader
                  icon={
                    <Bookmark className="h-4 w-4" />
                  }
                  title="Saved Opportunities"
                  description={`${stats.savedJobsCount} saved ${
                    stats.savedJobsCount ===
                    1
                      ? 'opportunity'
                      : 'opportunities'
                  }`}
                  action={
                    <Link
                      href="/jobs"
                      className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span className="hidden sm:inline">
                        Browse
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  }
                />

                <div className="pt-5">
                  {savedJobs.length >
                  0 ? (
                    <div className="space-y-3">
                      {savedJobs.map(
                        (savedJob) => {
                          const job =
                            savedJob.jobs;
                          const company =
                            job?.companies;

                          return (
                            <div
                              key={
                                savedJob.id
                              }
                              className="group rounded-2xl border border-border/40 bg-muted/10 p-4 transition-all hover:border-primary/30 hover:bg-muted/20"
                            >
                              <div className="flex gap-3">
                                <div className="hidden h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-background sm:flex">
                                  {company?.logo_url ? (
                                    <img
                                      src={
                                        company.logo_url
                                      }
                                      alt={
                                        company.name ||
                                        'Company'
                                      }
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <Briefcase className="h-5 w-5 text-muted-foreground" />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <h4 className="truncate text-sm font-bold">
                                        {job?.title ||
                                          'Untitled Role'}
                                      </h4>

                                      <p className="mt-1 truncate text-xs text-muted-foreground">
                                        {company?.name ||
                                          'Company'}
                                        {' • '}
                                        {job?.is_remote
                                          ? 'Remote'
                                          : job?.location ||
                                            'On-site'}
                                      </p>
                                    </div>

                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() =>
                                        handleRemoveSavedJob(
                                          savedJob.id
                                        )
                                      }
                                      className="h-8 w-8 shrink-0 rounded-xl text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500"
                                      aria-label="Remove saved job"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>

                                  <p className="mt-2 text-xs font-semibold text-primary">
                                    {job?.salary_min !=
                                      null &&
                                    job?.salary_max !=
                                      null
                                      ? `${
                                          job.salary_currency ||
                                          '$'
                                        }${job.salary_min.toLocaleString()} - ${
                                          job.salary_currency ||
                                          '$'
                                        }${job.salary_max.toLocaleString()}`
                                      : 'Salary not listed'}
                                  </p>

                                  {job?.slug && (
                                    <div className="mt-4 flex gap-2 border-t border-border/30 pt-3">
                                      <Link
                                        href={`/jobs/${job.slug}`}
                                        className="flex-1 sm:flex-none"
                                      >
                                        <Button
                                          size="sm"
                                          className="h-9 w-full gap-1.5 rounded-xl text-xs sm:w-auto"
                                        >
                                          <Eye className="h-3.5 w-3.5" />
                                          View Role
                                        </Button>
                                      </Link>

                                      <Link
                                        href={`/jobs/${job.slug}`}
                                        className="flex-1 sm:flex-none"
                                      >
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-9 w-full gap-1.5 rounded-xl border-border/60 text-xs sm:w-auto"
                                        >
                                          <Briefcase className="h-3.5 w-3.5" />
                                          Apply
                                        </Button>
                                      </Link>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-5 py-12 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-muted/30">
                        <Bookmark className="h-6 w-6 text-muted-foreground/60" />
                      </div>

                      <p className="text-sm font-semibold">
                        No saved jobs yet
                      </p>

                      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                        Save interesting
                        opportunities while
                        searching so you can
                        easily return to them.
                      </p>

                      <Link href="/jobs">
                        <Button
                          size="sm"
                          className="mt-4 gap-2 rounded-xl"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Browse Jobs
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* APPLICATIONS */}
            {activeTab ===
              'applications' && (
              <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
                <SectionHeader
                  icon={
                    <Briefcase className="h-4 w-4 text-purple-400" />
                  }
                  title="Submitted Applications"
                  description="Track the progress of your applications"
                  action={
                    <Badge
                      variant="outline"
                      className="border-border/50 text-[10px]"
                    >
                      {
                        recentApplications.length
                      }{' '}
                      Recent
                    </Badge>
                  }
                />

                <div className="pt-5">
                  {recentApplications.length >
                  0 ? (
                    <div className="space-y-3">
                      {recentApplications.map(
                        (app) => {
                          const job =
                            app.jobs;
                          const company =
                            job?.companies;
                          const status =
                            app.status ||
                            'pending';

                          return (
                            <div
                              key={app.id}
                              className="rounded-2xl border border-border/40 bg-muted/10 p-4 transition-all hover:border-primary/30 hover:bg-muted/20"
                            >
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                  <h4 className="truncate text-sm font-bold">
                                    {job?.title ||
                                      'Position'}
                                  </h4>

                                  <p className="mt-1 truncate text-xs text-muted-foreground">
                                    {company?.name ||
                                      'Company'}
                                    {' • '}
                                    {job?.is_remote
                                      ? 'Remote'
                                      : job?.location ||
                                        'On-site'}
                                  </p>

                                  <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Badge
                                      className={cn(
                                        'rounded-lg px-2.5 py-1 text-[10px] font-bold',
                                        getStatusColor(
                                          status
                                        )
                                      )}
                                    >
                                      {status.toUpperCase()}
                                    </Badge>

                                    <span className="text-[11px] text-muted-foreground">
                                      Applied{' '}
                                      {getTimeAgo(
                                        app.applied_at
                                      )}
                                    </span>
                                  </div>
                                </div>

                                {job?.slug && (
                                  <Link
                                    href={`/jobs/${job.slug}`}
                                    className="w-full sm:w-auto"
                                  >
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-9 w-full gap-1.5 rounded-xl border-border/60 text-xs sm:w-auto"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      View Posting
                                    </Button>
                                  </Link>
                                )}
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border/60 bg-muted/10 px-5 py-12 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-muted/30">
                        <Briefcase className="h-6 w-6 text-muted-foreground/60" />
                      </div>

                      <p className="text-sm font-semibold">
                        No applications
                        submitted yet
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Start exploring
                        opportunities and
                        submit your first
                        application.
                      </p>

                      <Link
                        href="/jobs"
                        className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
                      >
                        Find opportunities →
                      </Link>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </main>

          {/* SIDEBAR */}
          <aside className="min-w-0 space-y-6">

            {/* Profile */}
            <Card className="relative overflow-hidden rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative z-10">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/20 to-purple-500/20 text-xl font-bold text-primary shadow-inner sm:h-20 sm:w-20">
                      {profile?.avatar_url ? (
                        <img
                          src={
                            profile.avatar_url
                          }
                          alt={
                            profile.full_name ||
                            'Avatar'
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(
                          profile?.full_name ||
                            'U'
                        )
                      )}
                    </div>

                    {profile?.is_verified && (
                      <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-emerald-500">
                        <Check className="h-2.5 w-2.5 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold">
                      {profile?.full_name ||
                        'User Profile'}
                    </h3>

                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      @
                      {profile?.username ||
                        'user'}
                    </p>

                    {profile?.current_occupation && (
                      <p className="mt-2 truncate text-[11px] font-medium text-primary">
                        {
                          profile.current_occupation
                        }
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="border-border/50 bg-muted/20 text-[10px]"
                  >
                    {profile?.experience_level
                      ? `${profile.experience_level} level`
                      : 'Experience not set'}
                  </Badge>

                  <Badge
                    variant="outline"
                    className="border-border/50 bg-muted/20 text-[10px]"
                  >
                    {profile?.country ||
                      'Location pending'}
                  </Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href="/dashboard/profile">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 w-full gap-1.5 rounded-xl border-border/60 text-xs"
                    >
                      <User className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </Link>

                  <Link href="/dashboard/profile/edit">
                    <Button
                      size="sm"
                      className="h-9 w-full gap-1.5 rounded-xl text-xs"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>

            {/* Quick shortcuts */}
            <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="mb-4">
                <h4 className="text-xs font-bold uppercase tracking-[0.12em]">
                  Quick Shortcuts
                </h4>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  Jump directly to the tools
                  you use most.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link href="/jobs">
                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start gap-2 rounded-xl border-border/50 text-xs"
                  >
                    <Search className="h-3.5 w-3.5 text-primary" />
                    Search
                  </Button>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    setActiveTab('saved')
                  }
                  className="w-full"
                >
                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start gap-2 rounded-xl border-border/50 text-xs"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-amber-400" />
                    Saved
                  </Button>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      'applications'
                    )
                  }
                  className="w-full"
                >
                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start gap-2 rounded-xl border-border/50 text-xs"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-purple-400" />
                    Applications
                  </Button>
                </button>

                <Link href="/dashboard/talent-pool">
                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start gap-2 rounded-xl border-border/50 text-xs"
                  >
                    <Users className="h-3.5 w-3.5 text-emerald-400" />
                    Talent Pool
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="rounded-2xl border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                      <Bell className="h-4 w-4" />
                    </div>

                    <h4 className="text-sm font-bold">
                      Notifications
                    </h4>
                  </div>

                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Your latest alerts
                  </p>
                </div>

                {notifications.length >
                  0 && (
                  <button
                    type="button"
                    onClick={
                      handleMarkAllNotificationsRead
                    }
                    className="text-[10px] font-semibold text-primary hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="pt-4">
                {notifications.length >
                0 ? (
                  <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                    {notifications
                      .slice(0, 5)
                      .map(
                        (
                          notification
                        ) => (
                          <div
                            key={
                              notification.id
                            }
                            className="rounded-xl border border-border/30 bg-muted/20 p-3"
                          >
                            <div className="flex items-start gap-2">
                              <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-semibold leading-snug">
                                    {
                                      notification.title
                                    }
                                  </p>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMarkNotificationRead(
                                        notification.id
                                      )
                                    }
                                    className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-background hover:text-foreground"
                                    aria-label="Mark notification as read"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <p className="mt-1 line-clamp-3 text-[11px] leading-5 text-muted-foreground">
                                  {
                                    notification.message
                                  }
                                </p>

                                <p className="mt-2 text-[9px] text-muted-foreground">
                                  {getTimeAgo(
                                    notification.created_at
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border/50 bg-muted/10 px-4 py-6 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-400/80" />

                    <p className="text-xs font-semibold">
                      All caught up!
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground">
                      You have no unread
                      notifications.
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Talent Pool */}
            <Card className="relative overflow-hidden rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background/40 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative z-10">
                <Badge className="mb-3 border-primary/20 bg-primary/10 text-[9px] font-bold tracking-wide text-primary">
                  DISCOVERY STATUS
                </Badge>

                <h4 className="text-sm font-bold">
                  Talent Pool Visibility
                </h4>

                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {profile?.opt_in_talent_pool
                    ? 'Your profile is visible to employers looking for suitable candidates.'
                    : 'Opt into the talent pool to allow employers to discover your profile directly.'}
                </p>

                <Link
                  href="/dashboard/talent-pool"
                  className="mt-4 block"
                >
                  <Button
                    size="sm"
                    className="h-10 w-full gap-2 rounded-xl text-xs font-semibold"
                  >
                    {profile?.opt_in_talent_pool
                      ? 'Manage Settings'
                      : 'Opt In Now'}

                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          </aside>
        </div>

        {/* SUCCESS RATE */}
        {stats.successfulApplications >
          0 && (
          <section className="mt-6 sm:mt-8">
            <Card className="rounded-2xl border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 via-emerald-500/10 to-emerald-500/5 p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10">
                    <Award className="h-5 w-5 text-emerald-500" />
                  </div>

                  <div>
                    <p className="text-sm font-bold">
                      Application Success
                      Rate
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {stats.applicationsCount >
                      0
                        ? `${Math.round(
                            (stats.successfulApplications /
                              stats.applicationsCount) *
                              100
                          )}% of your applications were successful`
                        : 'Start applying to see your success rate'}
                    </p>
                  </div>
                </div>

                <Badge className="w-fit border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-400">
                  {
                    stats.successfulApplications
                  }{' '}
                  successful
                </Badge>
              </div>
            </Card>
          </section>
        )}
      </div>

      {/* LOGOUT DIALOG */}
      <AlertDialog
        open={showLogoutDialog}
        onOpenChange={
          setShowLogoutDialog
        }
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5 text-amber-500" />
              Logout?
            </AlertDialogTitle>

            <AlertDialogDescription className="leading-6">
              Are you sure you want to log
              out of your account?
              <br />
              <span className="text-sm text-muted-foreground">
                You'll need to sign in again
                to access your dashboard.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel className="w-full rounded-xl sm:w-auto">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleLogout}
              className="w-full rounded-xl bg-amber-500 text-white hover:bg-amber-600 sm:w-auto"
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
// MAIN EXPORT
// ============================================

export default function DashboardPage() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error) => {
        console.error(
          'Dashboard error:',
          error
        );

        if (
          typeof window !== 'undefined' &&
          process.env.NODE_ENV ===
            'production'
        ) {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <DashboardContent />
    </ErrorBoundary>
  );
}