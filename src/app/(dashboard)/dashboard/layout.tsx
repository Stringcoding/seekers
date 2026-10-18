// src/app/(dashboard)/dashboard/layout.tsx

'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Target,
  Award,
  BarChart3,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Clock,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT
// =============================================

const supabase = createClient();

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

const ACADEMY_NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard/academy',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'My Assessments',
    href: '/dashboard/academy/assessments',
    icon: <Target className="h-4 w-4" />,
    children: [
      {
        label: 'All Assessments',
        href: '/dashboard/academy/assessments',
        icon: <Target className="h-3.5 w-3.5" />,
      },
      {
        label: 'In Progress',
        href: '/dashboard/academy/assessments?status=in_progress',
        icon: <Clock className="h-3.5 w-3.5" />,
      },
      {
        label: 'Completed',
        href: '/dashboard/academy/assessments?status=graded',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'My Results',
    href: '/dashboard/academy/results',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'My Credentials',
    href: '/dashboard/academy/credentials',
    icon: <Award className="h-4 w-4" />,
    badge: 'Certified',
    badgeColor: 'success',
  },
];

// =============================================
// SIDEBAR COMPONENT
// =============================================

function AcademySidebar({
  isCollapsed,
  onToggle,
  pathname,
  isMobileMenuOpen,
  onMobileMenuClose,
}: {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    ACADEMY_NAV_ITEMS.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some(child => 
          pathname?.startsWith(child.href) || pathname === child.href
        );
        if (hasActiveChild) {
          setExpandedItems(prev => new Set(prev).add(item.label));
        }
      }
    });
  }, [pathname]);

  const toggleExpand = (label: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === '/dashboard/academy') return pathname === href;
    return pathname?.startsWith(href) || pathname === href;
  };

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary': return 'bg-primary/15 text-primary border-primary/30';
      case 'success': return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
      case 'warning': return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
      case 'destructive': return 'bg-red-500/15 text-red-500 border-red-500/30';
      default: return 'bg-muted/50 text-muted-foreground border-border/30';
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-background/95 backdrop-blur-xl border-r border-border/40 shadow-xl",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Sidebar Header */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between bg-background/80">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-foreground">My Academy</span>
              <span className="text-[10px] text-muted-foreground font-medium">Learning</span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 hidden lg:flex rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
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
            className="h-8 w-8 shrink-0 lg:hidden rounded-xl hover:bg-destructive/10 hover:text-destructive"
            onClick={onMobileMenuClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4 bg-background/50">
        <div className="space-y-1">
          {ACADEMY_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedItems.has(item.label);

            return (
              <div key={item.href}>
                {hasChildren ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                        active
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground group-hover:text-foreground",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isExpanded && item.children && (
                      <div className="ml-4 pl-3 mt-1.5 space-y-1 border-l border-border/40">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={onMobileMenuClose}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all font-medium",
                              isActive(child.href)
                                ? "bg-primary/10 text-primary font-semibold border border-primary/20 shadow-sm"
                                : "text-foreground/60 hover:bg-accent/50 hover:text-foreground"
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
                    onClick={onMobileMenuClose}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                      active
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
                        : "text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <span className="shrink-0">{item.icon}</span>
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

      {/* Bottom Stats */}
      <div className="p-3 border-t border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="space-y-2">
          {!isCollapsed && (
            <div className="px-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                My Stats
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-background/50 border border-border/30 justify-center lg:justify-start">
              <BookOpen className="h-3 w-3" />
              {!isCollapsed && <span className="text-xs font-medium text-foreground">0</span>}
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-background/50 border border-border/30 justify-center lg:justify-start">
              <Award className="h-3 w-3" />
              {!isCollapsed && <span className="text-xs font-medium text-foreground">0</span>}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// =============================================
// MAIN LAYOUT COMPONENT
// =============================================

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const prevPathnameRef = useRef<string | null>(null);

  // Close mobile menu on route change
  useEffect(() => {
    if (isMobileMenuOpen && prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      setIsMobileMenuOpen(false);
    }
    prevPathnameRef.current = pathname;
  }, [pathname, isMobileMenuOpen]);

  if (authLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading layout...</div>;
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
    <div className="flex min-h-[calc(100vh-64px)] bg-background relative overflow-x-hidden">
      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Starts exactly below the 64px global header) */}
      <div
        className={cn(
          "fixed top-16 bottom-0 left-0 z-40 transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <AcademySidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      {/* Main Content (Offset by sidebar width on desktop) */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        
        {/* Clean Neat Sub-Header */}
        <header className="sticky top-16 z-30 border-b border-border/40 bg-background/95 backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 -ml-2 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5 text-foreground" />
              </Button>

              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium">
                <Link href="/dashboard/academy" className="text-muted-foreground hover:text-primary transition-colors">
                  Academy
                </Link>
                {breadcrumbs.slice(2).map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                    {index === breadcrumbs.slice(2).length - 1 ? (
                      <span className="text-foreground font-semibold">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5 rounded-xl text-xs text-foreground hover:text-primary hover:bg-primary/10">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Main</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
            <ErrorBoundary
              variant="hero"
              showReport={true}
              onError={(error) => {
                console.error('Dashboard Academy error:', error);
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
