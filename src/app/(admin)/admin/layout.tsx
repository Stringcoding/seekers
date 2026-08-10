'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
MessageSquare,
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
  GraduationCap,
  BookOpen,
  Award,
  Plus,
  FileText,
  Layers,
  Globe,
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
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Companies',
        href: '/admin/companies',
        icon: <Building2 className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Company',
        href: '/admin/companies/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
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
  badge: 'Manage',
  badgeColor: 'primary',
  children: [
    {
      label: 'All Posts',
      href: '/admin/blog',
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      label: 'Create Post',
      href: '/admin/blog/new',
      icon: <Plus className="h-3.5 w-3.5" />,
    },
    {
      label: 'Categories',
      href: '/admin/blog/categories',
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      label: 'Comments',
      href: '/admin/blog/comments',
      icon: <MessageSquare className="h-3.5 w-3.5" />,
    },
  ],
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
  onLogout: () => void;
  userEmail?: string;
}

function Sidebar({
  isCollapsed,
  onToggle,
  pathname,
  isMobileMenuOpen,
  onMobileMenuClose,
  onLogout,
  userEmail,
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
        "flex flex-col h-full bg-card/60 backdrop-blur-2xl border-r border-border/40 transition-all duration-300 shadow-2xl lg:shadow-none",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight">Admin Panel</span>
              <span className="text-[10px] text-muted-foreground font-medium">Control Center</span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hidden lg:flex rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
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
            className="h-8 w-8 flex-shrink-0 lg:hidden rounded-xl hover:bg-destructive/10 hover:text-destructive"
            onClick={onMobileMenuClose}
          >
            <X className="h-4 w-4" />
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
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                        active
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:bg-card hover:text-foreground border border-transparent",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <Badge className={cn(
                              "text-[10px] px-1.5 py-0 border font-semibold",
                              getBadgeVariant(item.badgeColor)
                            )}>
                              {item.badge}
                            </Badge>
                          )}
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground group-hover:text-foreground",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isExpanded && hasChildren && item.children && (
                      <div className="ml-4 pl-3 mt-1.5 space-y-1 border-l border-border/40">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={handleNavClick}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all font-medium",
                              isActive(child.href)
                                ? "bg-primary/10 text-primary font-semibold border border-primary/20 shadow-sm"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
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
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                      active
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
                        : "text-muted-foreground hover:bg-card hover:text-foreground border border-transparent",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <Badge className={cn(
                            "text-[10px] px-1.5 py-0 border font-semibold",
                            active
                              ? "bg-white/20 text-white border-white/20"
                              : getBadgeVariant(item.badgeColor)
                          )}>
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Bottom User Section */}
      <div className="p-3 border-t border-border/40 bg-card/40 backdrop-blur-xl">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-background/50 border border-border/40">
          <Avatar className="h-9 w-9 rounded-xl border border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold rounded-xl">
              {userEmail?.[0]?.toUpperCase() || 'A'}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">Admin User</p>
              <p className="text-[10px] text-muted-foreground truncate">{userEmail || 'admin@aiseeker.com'}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onLogout}
            className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors flex-shrink-0"
          >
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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, isAdmin, signOut } = useAuth();
  const { addError, addSuccess } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ✅ ROBUST AUTH & REFRESH FIX: Wait for authLoading to finish before deciding redirects.
  // This completely eliminates the false "Logout and login immediately" error on F5 page refreshes.
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      addError('Please sign in to access the admin panel');
      router.push('/sign-in');
      return;
    }

    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      router.push('/');
      return;
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
      router.push('/sign-in');
    } catch (error) {
      addError('Failed to logout');
    }
  };

  // ✅ Elegant loading spinner during session rehydration
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 p-8 rounded-3xl bg-card/40 backdrop-blur-2xl border border-border/40 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-pulse shadow-lg shadow-primary/20">
            <LayoutDashboard className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold tracking-wide">Initializing Admin Portal...</p>
        </div>
      </div>
    );
  }

  // Prevent flash before redirect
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
    <div className="flex min-h-screen bg-background relative overflow-x-hidden">
      {/* Mobile Menu Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Fully Responsive */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
          userEmail={user?.email}
        />
      </div>

      {/* Main Content Wrapper */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              {/* Breadcrumb Navigation */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Link href="/admin" className="hover:text-primary transition-colors">
                  Admin
                </Link>
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-foreground font-semibold">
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
              {/* Notifications */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 relative rounded-xl hover:bg-primary/10 hover:text-primary transition-colors">
                      <Bell className="h-4 w-4" />
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive animate-pulse" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Notifications</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 bg-border/40" />

              {/* User Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2.5 h-10 px-2.5 rounded-xl hover:bg-card/60 transition-all border border-border/40">
                    <Avatar className="h-7 w-7 rounded-lg border border-primary/20">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold rounded-lg">
                        {user?.email?.[0]?.toUpperCase() || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-xs font-bold">
                      {user?.email?.split('@')[0] || 'Admin'}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl bg-card/90 backdrop-blur-2xl border-border/40 shadow-xl">
                  <DropdownMenuLabel className="px-3 py-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-xs font-bold leading-none">
                        {user?.email || 'Admin'}
                      </p>
                      <p className="text-[10px] leading-none text-muted-foreground font-medium">
                        Administrator Access
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/40" />
                  <DropdownMenuItem onClick={() => router.push('/admin/settings')} className="rounded-xl gap-2.5 text-xs font-medium cursor-pointer">
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/')} className="rounded-xl gap-2.5 text-xs font-medium cursor-pointer">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    View Live Site
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border/40" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="rounded-xl gap-2.5 text-xs font-semibold text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 bg-background/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}