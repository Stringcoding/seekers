// src/app/(stringpasscode)/stringpasscode/academy/layout.tsx
//
// Academy layout.   
//
// Applies ONLY to /stringpasscode/academy/* routes.
//
// Responsibilities:  
//   - Render the academy-specific sidebar
//   - Provide the content container for academy pages
//
// The stringpasscode header is provided by the parent layout at
// src/app/(stringpasscode)/stringpasscode/layout.tsx and appears above this
// entire layout. Do not duplicate it here.

'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  CreditCard,
  ScanFace,
  ShieldCog,
  GraduationCap,
  BookOpen,
  Target,
  Brain,
  Award,
  Users,
  BarChart3,
  Plus,
  FileText,
  Folder,
  LayoutDashboard,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  DollarSign,
  Globe,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// =============================================
// NAV CONFIGURATION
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
    href: '/stringpasscode/academy',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Courses',
    href: '/stringpasscode/academy/courses',
    icon: <BookOpen className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Courses',
        href: '/stringpasscode/academy/courses',
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Course',
        href: '/stringpasscode/academy/courses/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Modules',
    href: '/stringpasscode/academy/modules',
    icon: <Folder className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Modules',
        href: '/stringpasscode/academy/modules',
        icon: <Folder className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Module',
        href: '/stringpasscode/academy/modules/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Lessons',
    href: '/stringpasscode/academy/lessons',
    icon: <FileText className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Lessons',
        href: '/stringpasscode/academy/lessons',
        icon: <FileText className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Lesson',
        href: '/stringpasscode/academy/lessons/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Questions',
    href: '/stringpasscode/academy/questions',
    icon: <Brain className="h-4 w-4" />,
    badge: 'Bank',
    badgeColor: 'primary',
    children: [
      {
        label: 'Question Bank',
        href: '/stringpasscode/academy/questions',
        icon: <Brain className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Question',
        href: '/stringpasscode/academy/questions/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Assessments',
    href: '/stringpasscode/academy/assessments',
    icon: <Target className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Assessments',
        href: '/stringpasscode/academy/assessments',
        icon: <Target className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Assessment',
        href: '/stringpasscode/academy/assessments/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Enrollments',
    href: '/stringpasscode/academy/enrollments',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Certificates',
    href: '/stringpasscode/academy/certificates',
    icon: <Award className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/stringpasscode/academy/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Revenue',
    href: '/stringpasscode/academy/revenue',
    icon: <DollarSign className="h-4 w-4" />,
  },
  {
    label: 'See Attempts',
    href: '/stringpasscode/academy/attempts',
    icon: <ShieldCog className="h-4 w-4" />,
  },
  {
    label: 'Access Users',
    href: '/stringpasscode/academy/access',
    icon: <ScanFace className="h-4 w-4" />,
  },
  {
    label: 'Payment Methods',
    href: '/stringpasscode/academy/payment-methods',
    icon: <CreditCard className="h-4 w-4" />,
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
        const hasActiveChild = item.children.some(
          (child) =>
            pathname?.startsWith(child.href) || pathname === child.href
        );
        if (hasActiveChild) {
          setExpandedItems((prev) => new Set(prev).add(item.label));
        }
      }
    });
  }, [pathname]);

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === '/stringpasscode/academy') return pathname === href;
    return pathname?.startsWith(href) || pathname === href;
  };

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary':
        return 'bg-primary/15 text-primary border-primary/30';
      case 'success':
        return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
      case 'warning':
        return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
      case 'destructive':
        return 'bg-red-500/15 text-red-500 border-red-500/30';
      default:
        return 'bg-muted/50 text-muted-foreground border-border/30';
    }
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-background/95 backdrop-blur-xl border-r border-border/40 shadow-xl',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between bg-background/80">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-foreground">
                Academy
              </span>
              <span className="text-[10px] text-muted-foreground font-medium">
                Content Management
              </span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hidden lg:flex rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
          onClick={onToggle}
        >
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-300',
              isCollapsed ? 'rotate-90' : 'rotate-0'
            )}
          />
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
      <ScrollArea className="flex-1 px-3 py-4 bg-background/50">
        <div className="space-y-1.5">
          {ACADEMY_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const hasChildren = !!item.children?.length;
            const isExpanded = expandedItems.has(item.label);

            return (
              <div key={item.href}>
                {hasChildren ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium',
                        active
                          ? 'bg-primary/10 text-primary border border-primary/20'
                          : 'text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent',
                        isCollapsed && 'justify-center px-2'
                      )}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <Badge
                              className={cn(
                                'text-[10px] px-1.5 py-0 border font-semibold',
                                getBadgeVariant(item.badgeColor)
                              )}
                            >
                              {item.badge}
                            </Badge>
                          )}
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground group-hover:text-foreground',
                              isExpanded && 'rotate-180'
                            )}
                          />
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
                              'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all font-medium',
                              isActive(child.href)
                                ? 'bg-primary/10 text-primary font-semibold border border-primary/20 shadow-sm'
                                : 'text-foreground/60 hover:bg-accent/50 hover:text-foreground'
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
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium',
                      active
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold'
                        : 'text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent',
                      isCollapsed && 'justify-center px-2'
                    )}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <Badge
                            className={cn(
                              'text-[10px] px-1.5 py-0 border font-semibold',
                              active
                                ? 'bg-white/20 text-white border-white/20'
                                : getBadgeVariant(item.badgeColor)
                            )}
                          >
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

      {/* Bottom Back to stringpasscode Button (Matched from SEO layout) */}
      <div className="p-3 border-t border-border/40 bg-background/80">
        <Link href="/stringpasscode">
          <Button
            variant="ghost"
            size="sm"
            className="w-full gap-2 rounded-xl text-xs font-medium justify-start"
          >
            <Globe className="h-3.5 w-3.5" />
            {!isCollapsed && <span>Back to stringpasscode</span>}
          </Button>
        </Link>
      </div>
    </aside>
  );
}

// =============================================
// LAYOUT COMPONENT
// =============================================

export default function AcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, isstringpasscode } = useAuth();
  const { addError } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuCloseRef = useRef(false);

  // Fallback auth guard (Server guard already protects this, but retained for safety)
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/sign-in');
      return;
    }
    if (!isstringpasscode) {
      addError('Access denied. stringpasscode privileges required.');
      router.push('/');
    }
  }, [user, authLoading, isstringpasscode, router, addError]);

  // Close mobile menu on route change
  useEffect(() => {
    if (!mobileMenuCloseRef.current) {
      mobileMenuCloseRef.current = true;
      const t = setTimeout(() => setIsMobileMenuOpen(false), 0);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 p-8 rounded-3xl bg-card/40 backdrop-blur-2xl border border-border/40 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-pulse">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold tracking-wide text-foreground">
            Loading Academy...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isstringpasscode) return null;

  // Generate breadcrumbs
  const pathSegments = pathname?.split('/').filter(Boolean) || [];
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { href, label };
  });

  return (
    <div className="flex min-h-screen bg-background relative overflow-x-hidden">
      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out lg:translate-x-0',
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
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

      {/* Main Content */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
          isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        {/* Top Header (Matched from SEO layout) */}
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/95 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium">
                <Link
                  href="/stringpasscode/academy"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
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

            {/* Right Side Badge */}
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className="gap-1.5 text-foreground border-border/40 bg-background/60"
              >
                <GraduationCap className="h-3 w-3 text-primary" />
                <span className="hidden sm:inline">Academy Center</span>
              </Badge>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
