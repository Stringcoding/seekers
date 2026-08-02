// src/app/(admin)/admin/layout.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  Users,
  Settings,
  BarChart3,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Home,
  Bell,
  User,
  HelpCircle,
  LifeBuoy,
  Gift,
  Sparkles,
  Shield,
  Zap,
  GraduationCap,
  BookOpen,
  Award,
  Plus,
  FileText,
  ClipboardCheck,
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
  Target,
  Brain,
  Medal,
  Trophy,
  Diamond,
  Gem,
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
    href: '/admin',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Jobs',
    href: '/admin/jobs',
    icon: <Briefcase className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Jobs',
        href: '/admin/jobs',
        icon: <Briefcase className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Job',
        href: '/admin/jobs/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Academy',
    href: '/admin/academy',
    icon: <GraduationCap className="h-4 w-4" />,
    badge: 'Courses',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Courses',
        href: '/admin/academy',
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Course',
        href: '/admin/academy/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
      {
        label: 'Enrollments',
        href: '/admin/academy/enrollments',
        icon: <Users className="h-3.5 w-3.5" />,
      },
      {
        label: 'Certificates',
        href: '/admin/academy/certificates',
        icon: <Award className="h-3.5 w-3.5" />,
      },
      {
        label: 'Analytics',
        href: '/admin/academy/analytics',
        icon: <BarChart3 className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Companies',
    href: '/admin/companies',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: 'Users',
    href: '/admin/users',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/admin/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Referrals',
    href: '/admin/referrals',
    icon: <Globe className="h-4 w-4" />,
  },
  {
    label: 'Blog',
    href: '/admin/blog',
    icon: <FileText className="h-4 w-4" />,
  },
  {
    label: 'Categories',
    href: '/admin/categories',
    icon: <Layers className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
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
  onMobileMenuClose,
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
    if (href === '/admin') {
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
              <h1 className="font-bold text-sm leading-none">Admin Panel</h1>
              <p className="text-[10px] text-muted-foreground">Control Center</p>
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
      </ScrollArea>

      {/* Bottom Section */}
      <div className="p-3 border-t border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              A
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">Admin User</p>
              <p className="text-[10px] text-muted-foreground truncate">admin@aiseeker.com</p>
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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, isAdmin, signOut } = useAuth();
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ✅ FIXED: Check auth and redirect to sign-in if not authenticated
  useEffect(() => {
    // If auth is still loading, wait
    if (authLoading) return;

    // If user is not logged in, redirect to sign-in
    if (!user) {
      addError('Please sign in to access the admin panel');
      router.push('/sign-in');
      return;
    }

    // If user is logged in but not admin, redirect to home
    if (user && !isAdmin) {
      addError('Access denied. Admin privileges required.');
      router.push('/');
      return;
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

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

  // ✅ Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>
          <p className="text-sm font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  // ✅ Don't render anything if not logged in or not admin (will redirect in useEffect)
  if (!user || !isAdmin) {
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
                <Link href="/admin" className="hover:text-primary transition-colors">
                  Admin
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
                        {user?.email?.[0]?.toUpperCase() || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium">
                      {user?.email?.split('@')[0] || 'Admin'}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.email || 'Admin'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        Administrator
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/admin/settings')} className="gap-2">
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

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-background/50">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
