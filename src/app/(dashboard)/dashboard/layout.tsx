// src/app/(dashboard)/dashboard/layout.tsx

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Briefcase,
  Bookmark,
  User,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Home,
  Bell,
  Users,
  GraduationCap,
  BookOpen,
  Award,
  BarChart3,
  Search,
  Building2,
  TrendingUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ============================================================
// TYPES
// ============================================================

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
  children?: NavItem[];
}

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
  user: any;
  onLogout: () => void;
}

// ============================================================
// NAVIGATION
// ============================================================

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="h-[18px] w-[18px]" />,
  },
  {
    label: 'Academy',
    href: '/dashboard/academy',
    icon: <GraduationCap className="h-[18px] w-[18px]" />,
    badge: 'Learn',
    badgeColor: 'primary',
    children: [
      {
        label: 'My Learning',
        href: '/dashboard/academy',
        icon: <BookOpen className="h-4 w-4" />,
      },
      {
        label: 'Certificates',
        href: '/dashboard/academy/certificates',
        icon: <Award className="h-4 w-4" />,
      },
      {
        label: 'Progress',
        href: '/dashboard/academy/progress',
        icon: <BarChart3 className="h-4 w-4" />,
      },
    ],
  },
  {
    label: 'Applications',
    href: '/dashboard/applications',
    icon: <Briefcase className="h-[18px] w-[18px]" />,
    badge: 'Track',
    badgeColor: 'warning',
  },
  {
    label: 'Saved Jobs',
    href: '/dashboard/saved-jobs',
    icon: <Bookmark className="h-[18px] w-[18px]" />,
  },
  {
    label: 'Talent Pool',
    href: '/dashboard/talent-pool',
    icon: <Users className="h-[18px] w-[18px]" />,
    badge: 'Opt In',
    badgeColor: 'success',
  },
  {
    label: 'Profile',
    href: '/dashboard/profile',
    icon: <User className="h-[18px] w-[18px]" />,
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: <Settings className="h-[18px] w-[18px]" />,
  },
];

// ============================================================
// SIDEBAR
// ============================================================

function Sidebar({
  isCollapsed,
  onToggle,
  pathname,
  isMobileMenuOpen,
  onMobileMenuClose,
  user,
  onLogout,
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(
    new Set()
  );

  // ----------------------------------------------------------
  // Automatically keep Academy open while inside Academy
  // ----------------------------------------------------------

  useEffect(() => {
    if (pathname?.startsWith('/dashboard/academy')) {
      setExpandedItems((previous) => {
        if (previous.has('Academy')) return previous;

        const next = new Set(previous);
        next.add('Academy');
        return next;
      });
    }
  }, [pathname]);

  // ----------------------------------------------------------
  // Active route
  // ----------------------------------------------------------

  const isActive = useCallback(
    (href: string) => {
      if (href === '/dashboard') {
        return pathname === href;
      }

      return pathname === href || pathname?.startsWith(`${href}/`);
    },
    [pathname]
  );

  // ----------------------------------------------------------
  // Badge styling
  // ----------------------------------------------------------

  const getBadgeVariant = (
    color: NavItem['badgeColor']
  ) => {
    switch (color) {
      case 'primary':
        return 'bg-primary/10 text-primary border-primary/20';

      case 'success':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';

      case 'warning':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';

      case 'destructive':
        return 'bg-red-500/10 text-red-500 border-red-500/20';

      default:
        return 'bg-muted text-muted-foreground border-border/40';
    }
  };

  // ----------------------------------------------------------
  // Academy / submenu toggle
  // ----------------------------------------------------------

  const toggleExpand = (item: NavItem) => {
    const hasChildren = Boolean(item.children?.length);

    if (!hasChildren) return;

    // If desktop sidebar is collapsed, expand the sidebar first.
    if (isCollapsed) {
      onToggle();
    }

    setExpandedItems((previous) => {
      const next = new Set(previous);

      if (next.has(item.label)) {
        next.delete(item.label);
      } else {
        next.add(item.label);
      }

      return next;
    });
  };

  // ----------------------------------------------------------
  // Mobile navigation
  // ----------------------------------------------------------

  const handleNavClick = () => {
    if (isMobileMenuOpen) {
      onMobileMenuClose();
    }
  };

  // ----------------------------------------------------------
  // User information
  // ----------------------------------------------------------

  const displayName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'User';

  const fullName =
    user?.user_metadata?.full_name ||
    user?.email ||
    'User Account';

  const avatarUrl = user?.user_metadata?.avatar_url;

  const initials =
    user?.user_metadata?.full_name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((name: string) => name[0]?.toUpperCase())
      .join('') ||
    user?.email?.[0]?.toUpperCase() ||
    'U';

  return (
    <aside
      className={cn(
        'flex h-full flex-col overflow-hidden',
        'bg-background/95 backdrop-blur-2xl',
        'border-r border-border/50',
        'shadow-2xl shadow-black/5',
        'transition-[width] duration-300 ease-in-out',
        'lg:relative',
        isCollapsed ? 'w-[76px]' : 'w-[280px]'
      )}
    >
      {/* ================================================== */}
      {/* SIDEBAR HEADER */}
      {/* ================================================== */}

      <div
        className={cn(
          'flex h-[72px] flex-shrink-0 items-center',
          'border-b border-border/50',
          'px-4',
          isCollapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <Link
          href="/dashboard"
          onClick={handleNavClick}
          className={cn(
            'flex min-w-0 items-center',
            'transition-all duration-200',
            isCollapsed ? 'justify-center' : 'gap-3'
          )}
        >
          {/* Logo */}
          <div
            className={cn(
              'relative flex h-10 w-10 flex-shrink-0 items-center justify-center',
              'rounded-xl',
              'bg-gradient-to-br from-primary via-primary/90 to-primary/60',
              'shadow-lg shadow-primary/20',
              'ring-1 ring-primary/30'
            )}
          >
            <div className="absolute inset-0 rounded-xl bg-white/10" />
            <LayoutDashboard className="relative h-5 w-5 text-primary-foreground" />
          </div>

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-foreground">
                Dashboard
              </p>

              <p className="mt-0.5 truncate text-[10px] font-medium text-muted-foreground">
                AI Seeker Platform
              </p>
            </div>
          )}
        </Link>

        {/* Desktop collapse button */}
        {!isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className={cn(
              'hidden h-8 w-8 flex-shrink-0 rounded-lg lg:flex',
              'text-muted-foreground',
              'hover:bg-muted hover:text-foreground'
            )}
            aria-label="Collapse sidebar"
          >
            <ChevronDown className="h-4 w-4 rotate-90" />
          </Button>
        )}

        {/* Mobile close button */}
        {isMobileMenuOpen && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMobileMenuClose}
            className="h-9 w-9 flex-shrink-0 rounded-xl lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* ================================================== */}
      {/* NAVIGATION */}
      {/* ================================================== */}

      <ScrollArea className="flex-1">
        <div className={cn('px-3 py-5', isCollapsed && 'px-2')}>
          {!isCollapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
              Workspace
            </p>
          )}

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              const hasChildren = Boolean(item.children?.length);
              const isExpanded = expandedItems.has(item.label);

              // =================================================
              // ITEM WITH CHILDREN
              // =================================================

              if (hasChildren) {
                return (
                  <div key={item.href}>
                    <TooltipProvider delayDuration={400}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={() => toggleExpand(item)}
                            className={cn(
                              'group relative flex w-full items-center',
                              'rounded-xl',
                              'transition-all duration-200',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                              isCollapsed
                                ? 'h-11 justify-center px-2'
                                : 'min-h-11 gap-3 px-3',
                              active
                                ? 'bg-primary/10 text-primary'
                                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                            )}
                            aria-expanded={isExpanded}
                            aria-label={
                              isCollapsed
                                ? `Open ${item.label} menu`
                                : undefined
                            }
                          >
                            {/* Active indicator */}
                            {active && !isCollapsed && (
                              <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                            )}

                            <span
                              className={cn(
                                'flex flex-shrink-0 items-center justify-center',
                                'transition-transform duration-200',
                                'group-hover:scale-105',
                                active && 'text-primary'
                              )}
                            >
                              {item.icon}
                            </span>

                            {!isCollapsed && (
                              <>
                                <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
                                  {item.label}
                                </span>

                                {item.badge && (
                                  <Badge
                                    className={cn(
                                      'border px-1.5 py-0 text-[9px] font-semibold',
                                      getBadgeVariant(item.badgeColor)
                                    )}
                                  >
                                    {item.badge}
                                  </Badge>
                                )}

                                <ChevronDown
                                  className={cn(
                                    'h-4 w-4 flex-shrink-0 text-muted-foreground/70',
                                    'transition-transform duration-200',
                                    isExpanded && 'rotate-180'
                                  )}
                                />
                              </>
                            )}

                            {/* Collapsed active dot */}
                            {isCollapsed && active && (
                              <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-primary" />
                            )}
                          </button>
                        </TooltipTrigger>

                        {isCollapsed && (
                          <TooltipContent side="right" className="text-xs">
                            {item.label}
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>

                    {/* ================================================= */}
                    {/* ACADEMY CHILDREN */}
                    {/* ================================================= */}

                    {!isCollapsed &&
                      isExpanded &&
                      item.children && (
                        <div
                          className={cn(
                            'relative ml-4 mt-1.5 pl-4',
                            'border-l border-border/60'
                          )}
                        >
                          <div className="space-y-1">
                            {item.children.map((child) => {
                              const childActive = isActive(child.href);

                              return (
                                <Link
                                  key={child.href}
                                  href={child.href}
                                  onClick={handleNavClick}
                                  className={cn(
                                    'group relative flex min-h-10 items-center gap-3',
                                    'rounded-lg px-3',
                                    'text-xs font-medium',
                                    'transition-all duration-200',
                                    childActive
                                      ? 'bg-primary/10 text-primary'
                                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                  )}
                                >
                                  {childActive && (
                                    <span className="absolute -left-[19px] h-5 w-0.5 rounded-full bg-primary" />
                                  )}

                                  <span
                                    className={cn(
                                      'flex-shrink-0',
                                      childActive
                                        ? 'text-primary'
                                        : 'text-muted-foreground group-hover:text-foreground'
                                    )}
                                  >
                                    {child.icon}
                                  </span>

                                  <span className="truncate">
                                    {child.label}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </div>
                );
              }

              // =================================================
              // NORMAL NAVIGATION ITEM
              // =================================================

              return (
                <TooltipProvider
                  key={item.href}
                  delayDuration={400}
                >
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        onClick={handleNavClick}
                        className={cn(
                          'group relative flex items-center',
                          'rounded-xl',
                          'transition-all duration-200',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                          isCollapsed
                            ? 'h-11 justify-center px-2'
                            : 'min-h-11 gap-3 px-3',
                          active
                            ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                            : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                        )}
                      >
                        {/* Active indicator */}
                        {active && !isCollapsed && (
                          <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-foreground" />
                        )}

                        <span
                          className={cn(
                            'flex flex-shrink-0 items-center justify-center',
                            'transition-transform duration-200',
                            'group-hover:scale-105',
                            active
                              ? 'text-primary-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          )}
                        >
                          {item.icon}
                        </span>

                        {!isCollapsed && (
                          <>
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                              {item.label}
                            </span>

                            {item.badge && (
                              <Badge
                                className={cn(
                                  'border px-1.5 py-0 text-[9px] font-semibold',
                                  active
                                    ? 'border-white/20 bg-white/15 text-white'
                                    : getBadgeVariant(item.badgeColor)
                                )}
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}

                        {/* Collapsed notification dot */}
                        {isCollapsed && item.badge && (
                          <span
                            className={cn(
                              'absolute right-1.5 top-1.5',
                              'h-1.5 w-1.5 rounded-full',
                              active ? 'bg-white' : 'bg-primary'
                            )}
                          />
                        )}
                      </Link>
                    </TooltipTrigger>

                    {isCollapsed && (
                      <TooltipContent side="right" className="text-xs">
                        {item.label}
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </nav>

          {/* ================================================== */}
          {/* QUICK ACTIONS */}
          {/* ================================================== */}

          {!isCollapsed && (
            <>
              <Separator className="my-6 bg-border/50" />

              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
                Quick Actions
              </p>

              <div className="space-y-1">
                <Link
                  href="/jobs"
                  onClick={handleNavClick}
                  className="group flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <Search className="h-4 w-4 flex-shrink-0 group-hover:text-primary" />
                  <span>Find Jobs</span>
                </Link>

                <Link
                  href="/academy"
                  onClick={handleNavClick}
                  className="group flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <GraduationCap className="h-4 w-4 flex-shrink-0 group-hover:text-primary" />
                  <span>Browse Courses</span>
                </Link>

                <Link
                  href="/companies"
                  onClick={handleNavClick}
                  className="group flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <Building2 className="h-4 w-4 flex-shrink-0 group-hover:text-primary" />
                  <span>View Companies</span>
                </Link>

                <Link
                  href="/dashboard/talent-pool"
                  onClick={handleNavClick}
                  className="group flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <Users className="h-4 w-4 flex-shrink-0 group-hover:text-primary" />
                  <span>Talent Pool</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      {/* ================================================== */}
      {/* SIDEBAR USER CARD */}
      {/* ================================================== */}

      <div
        className={cn(
          'flex-shrink-0 border-t border-border/50',
          'bg-background/80 backdrop-blur-xl',
          isCollapsed ? 'p-2' : 'p-3'
        )}
      >
        {isCollapsed ? (
          <TooltipProvider delayDuration={400}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onToggle}
                  className="mx-auto flex rounded-xl p-1 transition-colors hover:bg-muted"
                >
                  <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </TooltipTrigger>

              <TooltipContent side="right">
                {displayName}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <div className="rounded-2xl border border-border/50 bg-muted/30 p-2.5">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 flex-shrink-0 ring-2 ring-primary/20">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground">
                  {displayName}
                </p>

                <p className="mt-0.5 truncate text-[10px] font-medium text-muted-foreground">
                  {user?.email || 'user@aiseeker.com'}
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={onLogout}
                className="h-8 w-8 flex-shrink-0 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

// ============================================================
// MAIN DASHBOARD LAYOUT
// ============================================================

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    loading: authLoading,
    signOut,
  } = useAuth();

  const {
    addError,
    addSuccess,
  } = useToast();

  // Keep Supabase client stable.
  const supabase = useMemo(() => createClient(), []);

  // ----------------------------------------------------------
  // UI state
  // ----------------------------------------------------------

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ----------------------------------------------------------
  // Dashboard data
  // ----------------------------------------------------------

  const [userProgress, setUserProgress] = useState<{
    total_courses: number;
    completed_courses: number;
    in_progress: number;
    certificates: number;
    average_progress: number;
  } | null>(null);

  const [notificationCount, setNotificationCount] = useState(0);

  // ==========================================================
  // AUTH CHECK
  // ==========================================================

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
      addError('Please sign in to access your dashboard');
    }
  }, [
    user,
    authLoading,
    router,
    addError,
  ]);

  // ==========================================================
  // CLOSE MOBILE MENU ON ROUTE CHANGE
  // ==========================================================

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // ==========================================================
  // PREVENT BODY SCROLL WHEN MOBILE MENU IS OPEN
  // ==========================================================

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  // ==========================================================
  // FETCH USER PROGRESS
  // ==========================================================

  useEffect(() => {
    const fetchUserProgress = async () => {
      if (!user) return;

      try {
        const {
          data: enrollments,
          error: enrollmentsError,
        } = await supabase
          .from('academy_enrollments')
          .select('status, progress')
          .eq('user_id', user.id);

        if (enrollmentsError) {
          throw enrollmentsError;
        }

        const {
          count: certificatesCount,
          error: certError,
        } = await supabase
          .from('academy_certificates')
          .select('*', {
            count: 'exact',
            head: true,
          })
          .eq('user_id', user.id);

        if (certError) {
          throw certError;
        }

        const total_courses =
          enrollments?.length || 0;

        const completed_courses =
          enrollments?.filter(
            (enrollment) =>
              enrollment.status === 'completed'
          ).length || 0;

        const in_progress =
          enrollments?.filter(
            (enrollment) =>
              enrollment.status === 'active'
          ).length || 0;

        const totalProgress =
          enrollments?.reduce(
            (sum, enrollment) =>
              sum + (enrollment.progress || 0),
            0
          ) || 0;

        const average_progress =
          total_courses > 0
            ? Math.round(
                totalProgress / total_courses
              )
            : 0;

        setUserProgress({
          total_courses,
          completed_courses,
          in_progress,
          certificates:
            certificatesCount || 0,
          average_progress,
        });
      } catch (error) {
        console.error(
          'Error fetching user progress:',
          error
        );
      }
    };

    fetchUserProgress();
  }, [user, supabase]);

  // ==========================================================
  // FETCH NOTIFICATION COUNT
  // ==========================================================

  useEffect(() => {
    const fetchNotificationCount =
      async () => {
        if (!user) return;

        try {
          const {
            count,
            error,
          } = await supabase
            .from('notifications')
            .select('*', {
              count: 'exact',
              head: true,
            })
            .eq('user_id', user.id)
            .eq('is_read', false);

          if (error) {
            throw error;
          }

          setNotificationCount(count || 0);
        } catch (error) {
          console.error(
            'Error fetching notification count:',
            error
          );
        }
      };

    fetchNotificationCount();
  }, [user, supabase]);

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = async () => {
    try {
      await signOut();

      addSuccess('Logged out successfully');

      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);

      addError('Failed to logout');
    }
  };

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-2xl animate-pulse" />

            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 shadow-xl ring-1 ring-primary/30">
              <LayoutDashboard className="h-8 w-8 animate-pulse text-primary-foreground" />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">
              Preparing your workspace...
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Please wait while we load your dashboard
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // ==========================================================
  // BREADCRUMBS
  // ==========================================================

  const pathSegments =
    pathname?.split('/').filter(Boolean) || [];

  const breadcrumbs = pathSegments.map(
    (segment, index) => {
      const href =
        '/' +
        pathSegments
          .slice(0, index + 1)
          .join('/');

      const label =
        segment.charAt(0).toUpperCase() +
        segment.slice(1).replace(/-/g, ' ');

      return {
        href,
        label,
      };
    }
  );

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <TooltipProvider delayDuration={400}>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        {/* ================================================== */}
        {/* MOBILE OVERLAY */}
        {/* ================================================== */}

        {isMobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() =>
              setIsMobileMenuOpen(false)
            }
            className={cn(
              'fixed inset-0 z-40 lg:hidden',
              'bg-black/40 backdrop-blur-sm',
              'animate-in fade-in duration-200'
            )}
          />
        )}

        {/* ================================================== */}
        {/* SIDEBAR */}
        {/* ================================================== */}

        <div
          className={cn(
            'fixed inset-y-0 left-0 z-50',
            'h-screen',
            'transition-transform duration-300 ease-out',
            'lg:sticky lg:top-0 lg:z-30',
            isMobileMenuOpen
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          )}
        >
          <Sidebar
            isCollapsed={isCollapsed}
            onToggle={() =>
              setIsCollapsed((previous) => !previous)
            }
            pathname={pathname || ''}
            isMobileMenuOpen={isMobileMenuOpen}
            onMobileMenuClose={() =>
              setIsMobileMenuOpen(false)
            }
            user={user}
            onLogout={handleLogout}
          />
        </div>

        {/* ================================================== */}
        {/* MAIN APP AREA */}
        {/* ================================================== */}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* ================================================= */}
          {/* HEADER */}
          {/* ================================================= */}

          <header
            className={cn(
              'sticky top-0 z-30',
              'h-16 flex-shrink-0',
              'border-b border-border/50',
              'bg-background/85 backdrop-blur-2xl',
              'supports-[backdrop-filter]:bg-background/65',
              'shadow-sm'
            )}
          >
            <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              {/* --------------------------------------------- */}
              {/* LEFT SIDE */}
              {/* --------------------------------------------- */}

              <div className="flex min-w-0 items-center gap-3">
                {/* Mobile menu */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setIsMobileMenuOpen(true)
                  }
                  className="h-9 w-9 flex-shrink-0 rounded-xl border border-border/40 lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="h-5 w-5" />
                </Button>

                {/* Mobile page title */}
                <div className="flex min-w-0 items-center sm:hidden">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {breadcrumbs.length > 0
                        ? breadcrumbs[
                            breadcrumbs.length - 1
                          ].label
                        : 'Dashboard'}
                    </p>
                  </div>
                </div>

                {/* Desktop breadcrumbs */}
                <nav className="hidden min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground sm:flex">
                  <Link
                    href="/dashboard"
                    className="flex flex-shrink-0 items-center gap-1.5 transition-colors hover:text-primary"
                  >
                    <Home className="h-3.5 w-3.5" />

                    <span>Dashboard</span>
                  </Link>

                  {breadcrumbs
                    .slice(1)
                    .map((crumb, index, array) => {
                      const isLast =
                        index ===
                        array.length - 1;

                      return (
                        <div
                          key={crumb.href}
                          className="flex min-w-0 items-center gap-2"
                        >
                          <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50" />

                          {isLast ? (
                            <span className="max-w-[220px] truncate rounded-md border border-border/40 bg-muted/50 px-2 py-1 font-semibold text-foreground">
                              {crumb.label}
                            </span>
                          ) : (
                            <Link
                              href={crumb.href}
                              className="truncate transition-colors hover:text-primary"
                            >
                              {crumb.label}
                            </Link>
                          )}
                        </div>
                      );
                    })}
                </nav>
              </div>

              {/* --------------------------------------------- */}
              {/* RIGHT SIDE */}
              {/* --------------------------------------------- */}

              <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
                {/* ========================================== */}
                {/* QUICK STATS */}
                {/* ========================================== */}

                {userProgress && (
                  <div
                    className={cn(
                      'hidden items-center gap-1.5',
                      'rounded-xl border border-border/50',
                      'bg-muted/40 p-1',
                      'md:flex'
                    )}
                  >
                    {/* Courses */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex cursor-default items-center gap-1.5 rounded-lg border border-border/30 bg-background/80 px-2.5 py-1.5 shadow-sm">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />

                          <span className="text-xs font-bold">
                            {userProgress.total_courses}
                          </span>
                        </div>
                      </TooltipTrigger>

                      <TooltipContent side="bottom">
                        Enrolled Courses
                      </TooltipContent>
                    </Tooltip>

                    {/* Certificates */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex cursor-default items-center gap-1.5 rounded-lg border border-border/30 bg-background/80 px-2.5 py-1.5 shadow-sm">
                          <Award className="h-3.5 w-3.5 text-amber-500" />

                          <span className="text-xs font-bold">
                            {userProgress.certificates}
                          </span>
                        </div>
                      </TooltipTrigger>

                      <TooltipContent side="bottom">
                        Certificates Earned
                      </TooltipContent>
                    </Tooltip>

                    {/* Progress */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex cursor-default items-center gap-1.5 rounded-lg border border-border/30 bg-background/80 px-2.5 py-1.5 shadow-sm">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />

                          <span className="text-xs font-bold">
                            {userProgress.average_progress}%
                          </span>
                        </div>
                      </TooltipTrigger>

                      <TooltipContent side="bottom">
                        Average Course Progress
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}

                <Separator
                  orientation="vertical"
                  className="hidden h-7 bg-border/50 md:block"
                />

                {/* ========================================== */}
                {/* NOTIFICATIONS */}
                {/* ========================================== */}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        router.push(
                          '/dashboard/notifications'
                        )
                      }
                      className="relative h-9 w-9 rounded-xl border border-border/40 bg-background/50 shadow-sm transition-colors hover:bg-muted"
                      aria-label="Notifications"
                    >
                      <Bell className="h-4 w-4 text-muted-foreground" />

                      {notificationCount > 0 && (
                        <span
                          className={cn(
                            'absolute -right-1 -top-1',
                            'flex h-4 min-w-4 items-center justify-center',
                            'rounded-full',
                            'bg-destructive',
                            'px-1',
                            'text-[9px] font-bold text-destructive-foreground',
                            'ring-2 ring-background'
                          )}
                        >
                          {notificationCount > 9
                            ? '9+'
                            : notificationCount}
                        </span>
                      )}
                    </Button>
                  </TooltipTrigger>

                  <TooltipContent side="bottom">
                    Notifications
                  </TooltipContent>
                </Tooltip>

                <Separator
                  orientation="vertical"
                  className="h-7 bg-border/50"
                />

                {/* ========================================== */}
                {/* USER MENU */}
                {/* ========================================== */}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        'h-10 rounded-xl',
                        'border border-border/40',
                        'bg-background/50',
                        'px-2 sm:px-2.5',
                        'shadow-sm',
                        'hover:bg-muted'
                      )}
                    >
                      <Avatar className="h-7 w-7 ring-2 ring-primary/20">
                        <AvatarImage
                          src={
                            user?.user_metadata
                              ?.avatar_url
                          }
                        />

                        <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                          {user?.email?.[0]?.toUpperCase() ||
                            'U'}
                        </AvatarFallback>
                      </Avatar>

                      <span className="hidden max-w-[110px] truncate px-1 text-xs font-semibold sm:inline">
                        {user?.user_metadata?.full_name?.split(
                          ' '
                        )[0] ||
                          user?.email?.split('@')[0] ||
                          'User'}
                      </span>

                      <ChevronDown className="ml-0.5 h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    className={cn(
                      'w-[260px] rounded-2xl p-2',
                      'border border-border/50',
                      'bg-background/95 backdrop-blur-2xl',
                      'shadow-2xl'
                    )}
                  >
                    <DropdownMenuLabel className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                          <AvatarImage
                            src={
                              user?.user_metadata
                                ?.avatar_url
                            }
                          />

                          <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
                            {user?.email?.[0]?.toUpperCase() ||
                              'U'}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {user?.user_metadata
                              ?.full_name ||
                              user?.email ||
                              'User Account'}
                          </p>

                          <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground">
                            {user?.email}
                          </p>
                        </div>
                      </div>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator className="bg-border/50" />

                    <DropdownMenuItem
                      onClick={() =>
                        router.push(
                          '/dashboard/profile'
                        )
                      }
                      className="cursor-pointer gap-3 rounded-xl py-2.5 text-xs font-medium"
                    >
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>Profile Settings</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() =>
                        router.push(
                          '/dashboard/settings'
                        )
                      }
                      className="cursor-pointer gap-3 rounded-xl py-2.5 text-xs font-medium"
                    >
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>Preferences</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => router.push('/')}
                      className="cursor-pointer gap-3 rounded-xl py-2.5 text-xs font-medium"
                    >
                      <Home className="h-4 w-4 text-muted-foreground" />
                      <span>Return to Main Site</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-border/50" />

                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer gap-3 rounded-xl py-2.5 text-xs font-semibold text-destructive focus:bg-destructive/10 focus:text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* ================================================= */}
          {/* PAGE CONTENT */}
          {/* ================================================= */}

          <main className="min-h-0 flex-1 overflow-y-auto bg-background/40">
            <div
              className={cn(
                'mx-auto w-full max-w-[1440px]',
                'px-4 py-5',
                'sm:px-6 sm:py-7',
                'lg:px-8 lg:py-8'
              )}
            >
              <ErrorBoundary
                variant="hero"
                showReport={true}
                onError={(error, errorInfo) => {
                  console.error(
                    'Dashboard content error:',
                    error,
                    errorInfo
                  );

                  if (
                    typeof window !== 'undefined' &&
                    process.env.NODE_ENV ===
                      'production'
                  ) {
                    // Send to error tracking if configured.
                  }
                }}
                onReset={() => {
                  window.location.reload();
                }}
              >
                {children}
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}