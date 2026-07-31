// app/(dashboard)/dashboard/academy/layout.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Award,
  BarChart3,
  ChevronRight,
  Loader2,
  Home,
  User,
  Settings,
  LogOut,
  Bell,
  Sparkles,
  Trophy,
  Clock,
  CheckCircle2,
  TrendingUp,
  Star,
  Crown,
  Shield,
  Zap,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Search,
  Filter,
  Plus,
  Users,
  Calendar,
  FileText,
  HelpCircle,
  LifeBuoy,
  MessageCircle,
  Gift,
  Rocket,
  Brain,
  Target,
  Flame,
  Medal,
  Gem,
  Diamond,
  AwardIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { createClient } from '@/lib/supabase/client';
import { getInitials } from '@/lib/utils';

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
    label: 'My Learning',
    href: '/dashboard/academy',
    icon: <BookOpen className="h-4 w-4" />,
    badge: 'Active',
    badgeColor: 'success',
  },
  {
    label: 'My Certificates',
    href: '/dashboard/academy/certificates',
    icon: <Award className="h-4 w-4" />,
    badge: 'Issued',
    badgeColor: 'warning',
  },
  {
    label: 'Learning Progress',
    href: '/dashboard/academy/progress',
    icon: <BarChart3 className="h-4 w-4" />,
    badge: 'Track',
    badgeColor: 'primary',
  },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface UserProgress {
  total_courses: number;
  completed_courses: number;
  in_progress: number;
  certificates: number;
  average_progress: number;
}

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  userProgress: UserProgress | null;
}

function Sidebar({ isCollapsed, onToggle, pathname, userProgress }: SidebarProps) {
  const isActive = useCallback((href: string) => {
    if (href === '/dashboard/academy') {
      return pathname === href;
    }
    return pathname?.startsWith(href) || pathname === href;
  }, [pathname]);

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary': return 'bg-primary/10 text-primary border-primary/20';
      case 'success': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'destructive': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-muted text-muted-foreground border-border/20';
    }
  };

  return (
    <aside className={cn(
      "relative flex flex-col h-full transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-56"
    )}>
      {/* Logo Section */}
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <h1 className="font-bold text-sm leading-none">AI Academy</h1>
              <p className="text-[10px] text-muted-foreground">My Learning</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hidden sm:flex"
          onClick={onToggle}
        >
          <ChevronDown className={cn(
            "h-4 w-4 transition-transform duration-300",
            isCollapsed ? "rotate-90" : "rotate-0"
          )} />
        </Button>
      </div>

      {/* User Progress */}
      {!isCollapsed && userProgress && (
        <div className="p-3 border-b border-border/50">
          <Card className="p-3 bg-primary/5 border-primary/20">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-semibold">{userProgress.average_progress}%</span>
              </div>
              <Progress value={userProgress.average_progress} className="h-1.5" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{userProgress.completed_courses} completed</span>
                <span>{userProgress.in_progress} in progress</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-3">
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all group",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  isCollapsed && "justify-center px-2"
                )}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!isCollapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <Badge className={cn(
                        "text-[10px] px-1.5 py-0 border",
                        active
                          ? "bg-white/20 text-white border-white/20"
                          : getBadgeVariant(item.badgeColor)
                      )}>
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
                {isCollapsed && item.badge && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-500" />
                )}
              </Link>
            );
          })}
        </div>

        {!isCollapsed && (
          <>
            <Separator className="my-4" />
            <div className="space-y-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider px-3 mb-2">
                Quick Links
              </p>
              <Link
                href="/academy"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Rocket className="h-4 w-4" />
                Browse Courses
              </Link>
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <User className="h-4 w-4" />
                My Profile
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </div>
          </>
        )}
      </ScrollArea>

      {/* Bottom Section */}
      <div className="p-3 border-t border-border/50">
        {!isCollapsed ? (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-muted/20">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">AI Academy</p>
              <p className="text-[10px] text-muted-foreground truncate">Student Dashboard</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check auth
  useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in');
      addError('Please sign in to access your dashboard');
    }
  }, [user, loading, router, addError]);

  // Fetch user progress
  useEffect(() => {
    const fetchUserProgress = async () => {
      if (!user) return;

      setIsLoading(true);

      try {
        // Get enrollments
        const { data: enrollments, error: enrollmentsError } = await supabase
          .from('academy_enrollments')
          .select('status, progress')
          .eq('user_id', user.id);

        if (enrollmentsError) throw enrollmentsError;

        // Get certificates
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
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProgress();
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
  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium">Loading Academy</p>
            <Progress value={45} className="w-48 h-1" />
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
    <div className="flex flex-col min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              className="h-9 w-9"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold text-sm">AI Academy</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-[10px] text-white flex items-center justify-center">
                    3
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2 text-center text-sm text-muted-foreground">
                  No new notifications
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {getInitials(user?.user_metadata?.full_name || user?.email || 'U')}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.user_metadata?.full_name || 'User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="gap-2">
                  <Link href="/dashboard/profile">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="gap-2">
                  <Link href="/dashboard/settings">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="gap-2 text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
        <div className={cn(
          "fixed top-0 left-0 z-50 h-full w-72 bg-background border-r border-border/50 transition-transform duration-300",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-bold">AI Academy</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="p-4">
            <Sidebar
              isCollapsed={false}
              onToggle={() => {}}
              pathname={pathname || ''}
              userProgress={userProgress}
            />
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className={cn(
          "hidden lg:block h-full sticky top-0 border-r border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300",
          isCollapsed ? "w-16" : "w-56"
        )}>
          <Sidebar
            isCollapsed={isCollapsed}
            onToggle={() => setIsCollapsed(!isCollapsed)}
            pathname={pathname || ''}
            userProgress={userProgress}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Desktop Header */}
          <header className="hidden lg:flex sticky top-0 z-40 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between px-6 w-full">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Link href="/dashboard" className="hover:text-primary transition-colors">
                    Dashboard
                  </Link>
                  {breadcrumbs.map((crumb, index) => (
                    <div key={crumb.href} className="flex items-center gap-2">
                      <ChevronRight className="h-4 w-4" />
                      {index === breadcrumbs.length - 1 ? (
                        <span className="text-foreground font-medium">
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
              <div className="flex items-center gap-3">
                {/* Quick Stats */}
                {userProgress && (
                  <div className="flex items-center gap-4 text-sm">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{userProgress.total_courses}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>Enrolled Courses</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1">
                            <Award className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{userProgress.certificates}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>Certificates Earned</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{userProgress.average_progress}%</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>Average Progress</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                )}
                <Separator orientation="vertical" className="h-6" />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                      <Bell className="h-5 w-5" />
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-[10px] text-white flex items-center justify-center">
                        3
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      No new notifications
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.user_metadata?.avatar_url} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {getInitials(user?.user_metadata?.full_name || user?.email || 'U')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden xl:flex flex-col items-start">
                        <span className="text-xs font-medium leading-none">
                          {user?.user_metadata?.full_name || 'User'}
                        </span>
                        <span className="text-[10px] text-muted-foreground leading-none">
                          Student
                        </span>
                      </div>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden xl:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user?.user_metadata?.full_name || 'User'}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="gap-2">
                      <Link href="/dashboard/profile">
                        <User className="h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="gap-2">
                      <Link href="/dashboard/settings">
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="gap-2 text-destructive focus:text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}