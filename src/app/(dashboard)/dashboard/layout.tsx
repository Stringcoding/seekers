// src/app/(dashboard)/dashboard/layout.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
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
  Calendar as CalendarIcon,
  MapPin,
  DollarSign,
  Clock as ClockIcon,
  Award as AwardIcon,
  Medal as MedalIcon,
  Trophy as TrophyIcon,
  Crown as CrownIcon,
  Diamond as DiamondIcon,
  Gem as GemIcon,
  Sparkle,
  Stars,
  Sun,
  Moon,
  Palette,
  AtSign,
  Hash,
  Link2,
  Globe2,
  MapPin as MapPinIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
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
}

function Sidebar({ 
  isCollapsed, 
  onToggle, 
  pathname, 
  isMobileMenuOpen, 
  onMobileMenuClose 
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
      case 'primary': return 'bg-primary/10 text-primary border-primary/20';
      case 'success': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'destructive': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-muted text-muted-foreground border-border/20';
    }
  };

  // Handle navigation click - closes mobile menu
  const handleNavClick = () => {
    if (isMobileMenuOpen) {
      onMobileMenuClose();
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-background border-r border-border/50 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <h1 className="font-bold text-sm leading-none">Dashboard</h1>
              <p className="text-[10px] text-muted-foreground">AI Seeker</p>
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
        {/* Mobile close button */}
        {isMobileMenuOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0 lg:hidden"
            onClick={onMobileMenuClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-3">
        <div className="space-y-1">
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
                        "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all group",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <Badge className={cn(
                              "text-[10px] px-1.5 py-0 border",
                              getBadgeVariant(item.badgeColor)
                            )}>
                              {item.badge}
                            </Badge>
                          )}
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isExpanded && hasChildren && item.children && (
                      <div className="ml-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={handleNavClick}
                            className={cn(
                              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all",
                              isActive(child.href)
                                ? "bg-primary/5 text-primary font-medium"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            {child.icon}
                            {child.label}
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
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all group",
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
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Links */}
        {!isCollapsed && (
          <>
            <Separator className="my-4" />
            <div className="space-y-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider px-3 mb-2">
                Quick Actions
              </p>
              <Link
                href="/jobs"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Search className="h-4 w-4" />
                Find Jobs
              </Link>
              <Link
                href="/academy"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <GraduationCap className="h-4 w-4" />
                Browse Courses
              </Link>
              <Link
                href="/companies"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Building2 className="h-4 w-4" />
                View Companies
              </Link>
              <Link
                href="/dashboard/talent-pool"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Users className="h-4 w-4" />
                Talent Pool
              </Link>
            </div>
          </>
        )}
      </ScrollArea>

      {/* Bottom Section */}
      <div className="p-3 border-t border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              U
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">User</p>
              <p className="text-[10px] text-muted-foreground truncate">user@aiseeker.com</p>
            </div>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <LogOut className="h-4 w-4 text-muted-foreground" />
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
  const supabase = createClient();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userProgress, setUserProgress] = useState<{
    total_courses: number;
    completed_courses: number;
    in_progress: number;
    certificates: number;
    average_progress: number;
  } | null>(null);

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
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>
          <p className="text-sm font-medium">Loading Dashboard...</p>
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
    <div className="flex min-h-screen bg-background">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Mobile responsive */}
      <div
        className={cn(
          "fixed lg:sticky top-0 z-50 h-screen transition-transform duration-300",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <Sidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className={cn(
        "flex-1 transition-all duration-300",
        isCollapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              {/* Breadcrumb */}
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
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

            <div className="flex items-center gap-2">
              {/* Quick Stats */}
              {userProgress && (
                <div className="hidden md:flex items-center gap-3 text-xs">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/30">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          <span className="font-medium">{userProgress.total_courses}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Enrolled Courses</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/30">
                          <Award className="h-3.5 w-3.5 text-amber-500" />
                          <span className="font-medium">{userProgress.certificates}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Certificates Earned</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/30">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="font-medium">{userProgress.average_progress}%</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Average Progress</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}

              <Separator orientation="vertical" className="h-6 hidden md:block" />

              {/* Notifications */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                      <Bell className="h-5 w-5" />
                      <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-[10px] text-white flex items-center justify-center">
                        3
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Notifications</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6" />

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {user?.email?.[0]?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium">
                      {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.user_metadata?.full_name || user?.email || 'User'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/dashboard/profile')} className="gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/dashboard/settings')} className="gap-2">
                    <Settings className="h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/')} className="gap-2">
                    <Home className="h-4 w-4" />
                    View Site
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

        {/* ✅ FIXED: Centered content with max width */}
        <main className="flex-1 overflow-y-auto bg-background/50">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
