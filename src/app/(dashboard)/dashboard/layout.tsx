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
  Target,
  Sparkles,
  Shield,
  Zap,
  FileText,
  Clock,
  Calendar,
  TrendingUp,
  Star,
  Crown,
  Layers,
  Globe,
  Mail,
  Phone,
  MessageCircle,
  Rocket,
  Brain,
  Medal,
  Trophy,
  Diamond,
  Gem,
  HelpCircle,
  LifeBuoy,
  Gift,
  Building2,
  Search,
  Eye,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Filter,
  Plus,
  Trash2,
  Edit,
  Copy,
  Share2,
  ExternalLink,
  Download,
  Upload,
  Printer,
  ChevronUp,
  MoreVertical,
  Sliders,
  PieChart,
  LineChart,
  Activity,
  Info,
  MapPin,
  DollarSign,
  Sun,
  Moon,
  Palette,
  AtSign,
  Hash,
  Link2,
  Globe2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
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
// ✅ FIX 1: Added Error Boundary import
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// NAVIGATION CONFIGURATION
// =============================================

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
  children?: NavItem[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Academy',
    href: '/dashboard/academy',
    icon: <GraduationCap className="h-4 w-4" />,
    badge: 'Learn',
    badgeColor: 'primary',
    children: [
      {
        label: 'My Learning',
        href: '/dashboard/academy',
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        label: 'Certificates',
        href: '/dashboard/academy/certificates',
        icon: <Award className="h-3.5 w-3.5" />,
      },
      {
        label: 'Progress',
        href: '/dashboard/academy/progress',
        icon: <BarChart3 className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Applications',
    href: '/dashboard/applications',
    icon: <Briefcase className="h-4 w-4" />,
    badge: 'Track',
    badgeColor: 'warning',
  },
  {
    label: 'Saved Jobs',
    href: '/dashboard/saved-jobs',
    icon: <Bookmark className="h-4 w-4" />,
  },
  {
    label: 'Talent Pool',
    href: '/dashboard/talent-pool',
    icon: <Users className="h-4 w-4" />,
    badge: 'Opt In',
    badgeColor: 'success',
  },
  {
    label: 'Profile',
    href: '/dashboard/profile',
    icon: <User className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: <Settings className="h-4 w-4" />,
  },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
  user: any;
}

function Sidebar({ 
  isCollapsed, 
  onToggle, 
  pathname, 
  isMobileMenuOpen, 
  onMobileMenuClose,
  user,
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpand = (label: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  };

  const isActive = useCallback((href: string) => {
    if (href === '/dashboard') {
      return pathname === href;
    }
    return pathname?.startsWith(href) || pathname === href;
  }, [pathname]);

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary': return 'bg-primary/10 text-primary border-primary/20 shadow-sm';
      case 'success': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-sm';
      case 'warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-sm';
      case 'destructive': return 'bg-red-500/10 text-red-500 border-red-500/20 shadow-sm';
      default: return 'bg-muted text-muted-foreground border-border/20';
    }
  };

  const handleNavClick = () => {
    if (isMobileMenuOpen) {
      onMobileMenuClose();
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-background/90 backdrop-blur-xl border-r border-border/40 transition-all duration-300 shadow-2xl lg:shadow-none",
        isCollapsed ? "w-20 lg:w-16" : "w-72 sm:w-64"
      )}
    >
      {/* Logo Section */}
      <div className="p-4 sm:p-5 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20 ring-1 ring-primary/30">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <h1 className="font-bold text-sm tracking-tight text-foreground leading-none">Dashboard</h1>
              <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">AI Seeker Platform</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hidden sm:flex hover:bg-muted/60 transition-colors"
          onClick={onToggle}
        >
          <ChevronDown className={cn(
            "h-4 w-4 transition-transform duration-300 text-muted-foreground",
            isCollapsed ? "rotate-90" : "rotate-0"
          )} />
        </Button>
        {isMobileMenuOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 flex-shrink-0 lg:hidden hover:bg-muted/60 rounded-xl"
            onClick={onMobileMenuClose}
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedItems.has(item.label);

            return (
              <div key={item.href}>
                {hasChildren ? (
                  <>
                    <button
                      onClick={() => {
                        toggleExpand(item.label);
                        handleNavClick();
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                        active
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className={cn("flex-shrink-0 transition-transform duration-200 group-hover:scale-110", active && "text-primary")}>{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          {item.badge && (
                            <Badge className={cn(
                              "text-[10px] px-2 py-0.5 border font-semibold",
                              getBadgeVariant(item.badgeColor)
                            )}>
                              {item.badge}
                            </Badge>
                          )}
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground/70",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isExpanded && hasChildren && item.children && (
                      <div className="ml-6 mt-1.5 space-y-1 border-l border-border/40 pl-3">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={handleNavClick}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200",
                              isActive(child.href)
                                ? "bg-primary/10 text-primary font-semibold shadow-sm"
                                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                          >
                            {child.icon}
                            <span className="truncate">{child.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    onClick={handleNavClick}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                      active
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <span className={cn("flex-shrink-0 transition-transform duration-200 group-hover:scale-110", active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")}>{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <Badge className={cn(
                            "text-[10px] px-2 py-0.5 border font-semibold",
                            active
                              ? "bg-white/20 text-white border-white/20 shadow-none"
                              : getBadgeVariant(item.badgeColor)
                          )}>
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                    {isCollapsed && item.badge && (
                      <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background animate-pulse" />
                    )}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Links */}
        {!isCollapsed && (
          <>
            <Separator className="my-5 bg-border/40" />
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2.5">
                Quick Actions
              </p>
              <Link
                href="/jobs"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-all duration-200 group"
              >
                <Search className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>Find Jobs</span>
              </Link>
              <Link
                href="/academy"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-all duration-200 group"
              >
                <GraduationCap className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>Browse Courses</span>
              </Link>
              <Link
                href="/companies"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-all duration-200 group"
              >
                <Building2 className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>View Companies</span>
              </Link>
              <Link
                href="/dashboard/talent-pool"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-all duration-200 group"
              >
                <Users className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <span>Talent Pool</span>
              </Link>
            </div>
          </>
        )}
      </ScrollArea>

      {/* Bottom Section - ✅ FIX 2: Use actual user data */}
      <div className="p-3 border-t border-border/40 bg-background/60 backdrop-blur-md">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-muted/30 border border-border/30">
          <Avatar className="h-8 w-8 ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">
                {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User Account'}
              </p>
              <p className="text-[10px] text-muted-foreground truncate font-medium">
                {user?.email || 'user@aiseeker.com'}
              </p>
            </div>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors flex-shrink-0">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}

// =============================================
// MAIN LAYOUT COMPONENT
// =============================================

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  // ✅ FIX 3: Memoize Supabase client
  const supabase = useMemo(() => createClient(), []);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userProgress, setUserProgress] = useState<{
    total_courses: number;
    completed_courses: number;
    in_progress: number;
    certificates: number;
    average_progress: number;
  } | null>(null);
  // ✅ FIX 4: Add notification count state
  const [notificationCount, setNotificationCount] = useState(0);

  // Check auth
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in');
      addError('Please sign in to access your dashboard');
    }
  }, [user, authLoading, router, addError]);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Fetch user progress
  useEffect(() => {
    const fetchUserProgress = async () => {
      if (!user) return;

      try {
        const { data: enrollments, error: enrollmentsError } = await supabase
          .from('academy_enrollments')
          .select('status, progress')
          .eq('user_id', user.id);

        if (enrollmentsError) throw enrollmentsError;

        const { count: certificatesCount, error: certError } = await supabase
          .from('academy_certificates')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (certError) throw certError;

        const total_courses = enrollments?.length || 0;
        const completed_courses = enrollments?.filter(e => e.status === 'completed').length || 0;
        const in_progress = enrollments?.filter(e => e.status === 'active').length || 0;
        const totalProgress = enrollments?.reduce((sum, e) => sum + (e.progress || 0), 0) || 0;
        const average_progress = total_courses > 0 ? Math.round(totalProgress / total_courses) : 0;

        setUserProgress({
          total_courses,
          completed_courses,
          in_progress,
          certificates: certificatesCount || 0,
          average_progress,
        });

      } catch (error) {
        console.error('Error fetching user progress:', error);
      }
    };

    fetchUserProgress();
  }, [user, supabase]);

  // ✅ FIX 5: Fetch notification count
  useEffect(() => {
    const fetchNotificationCount = async () => {
      if (!user) return;

      try {
        const { count, error } = await supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false);

        if (error) throw error;
        setNotificationCount(count || 0);
      } catch (error) {
        console.error('Error fetching notification count:', error);
      }
    };

    fetchNotificationCount();
  }, [user, supabase]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
      router.push('/');
    } catch (error) {
      addError('Failed to logout');
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
            <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-xl ring-1 ring-primary/30">
              <LayoutDashboard className="h-8 w-8 text-white animate-pulse" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">Preparing your workspace...</p>
            <p className="text-xs text-muted-foreground">Please wait while we load your dashboard</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Generate breadcrumbs
  const pathSegments = pathname?.split('/').filter(Boolean) || [];
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { href, label };
  });

  return (
    <div className="flex min-h-screen bg-background selection:bg-primary/20 selection:text-primary">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden transition-opacity duration-300 animate-in fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed lg:sticky top-0 z-50 h-screen transition-transform duration-300 ease-in-out",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <Sidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
          user={user}
        />
      </div>

      {/* Main Content Container */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300",
        isCollapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-muted/60 transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5 text-muted-foreground" />
              </Button>

              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-xs sm:text-sm text-muted-foreground font-medium">
                <Link href="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-foreground font-semibold px-2 py-0.5 rounded-md bg-muted/50 border border-border/40">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="hover:text-primary transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4">
              {/* Quick Stats Widget */}
              {userProgress && (
                <div className="hidden md:flex items-center gap-2 bg-muted/40 p-1 rounded-xl border border-border/40 shadow-inner">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background/80 shadow-xs border border-border/30 hover:border-primary/40 transition-colors cursor-pointer">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          <span className="text-xs font-bold text-foreground">{userProgress.total_courses}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">Enrolled Courses</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background/80 shadow-xs border border-border/30 hover:border-amber-500/40 transition-colors cursor-pointer">
                          <Award className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-xs font-bold text-foreground">{userProgress.certificates}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">Certificates Earned</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background/80 shadow-xs border border-border/30 hover:border-emerald-500/40 transition-colors cursor-pointer">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-xs font-bold text-foreground">{userProgress.average_progress}%</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">Average Course Progress</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}

              <Separator orientation="vertical" className="h-6 hidden md:block bg-border/40" />

              {/* ✅ FIX 6: Notifications Button with dynamic count */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 relative rounded-xl hover:bg-muted/60 transition-colors border border-border/40 shadow-xs">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      {notificationCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-white font-bold flex items-center justify-center ring-2 ring-background animate-pulse">
                          {notificationCount > 9 ? '9+' : notificationCount}
                        </span>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Notifications</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 bg-border/40" />

              {/* User Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2.5 h-10 px-2.5 rounded-xl hover:bg-muted/60 transition-colors border border-border/40 shadow-xs">
                    <Avatar className="h-7 w-7 ring-2 ring-primary/20">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                        {user?.email?.[0]?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-xs font-semibold text-foreground truncate max-w-[100px]">
                      {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 p-2 rounded-2xl shadow-xl border border-border/40 bg-background/95 backdrop-blur-xl">
                  <DropdownMenuLabel className="p-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-xs font-bold text-foreground leading-none truncate">
                        {user?.user_metadata?.full_name || user?.email || 'User Account'}
                      </p>
                      <p className="text-[11px] font-medium text-muted-foreground truncate">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-1 bg-border/40" />
                  <DropdownMenuItem onClick={() => router.push('/dashboard/profile')} className="gap-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/dashboard/settings')} className="gap-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer">
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    <span>Preferences</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/')} className="gap-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <span>Return to Main Site</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-1 bg-border/40" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="gap-2.5 py-2 rounded-xl text-xs font-semibold text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Main Content View */}
        <main className="flex-1 overflow-y-auto bg-background/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full animate-in fade-in-50 duration-300">
            {/* ✅ FIX 7: Wrap children with ErrorBoundary */}
            <ErrorBoundary 
              variant="hero"
              showReport={true}
              onError={(error, errorInfo) => {
                console.error('Dashboard content error:', error);
                if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
                  // Send to error tracking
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
  );
}