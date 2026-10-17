'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
// Import the icon

 
import {
  BarChart3,
  LayoutDashboard,
  Settings,
  FileText,
  Briefcase,
  GraduationCap,
  ArrowRightLeft,
  Activity,
  History,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  Search,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  disabled?: boolean;
}

const SEO_NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    href: '/admin/seo',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Global Settings',
    href: '/admin/seo/settings',
    icon: <Settings className="h-4 w-4" />,
  },
  {
    label: 'Page SEO',
    href: '/admin/seo/pages',
    icon: <FileText className="h-4 w-4" />,
  },
  {
    label: 'Jobs SEO',
    href: '/admin/seo/jobs',
    icon: <Briefcase className="h-4 w-4" />,
    
  },
  {
    label: 'Academy SEO',
    href: '/admin/seo/academy',
    icon: <GraduationCap className="h-4 w-4" />,
    
  },
  {
    label: 'Redirects',
    href: '/admin/seo/redirects',
    icon: <ArrowRightLeft className="h-4 w-4" />,
    
  },
  {
    label: 'Audits',
    href: '/admin/seo/audits',
    icon: <Activity className="h-4 w-4" />,
    
  },
  {
    label: 'Change Log',
    href: '/admin/seo/log',
    icon: <History className="h-4 w-4" />,
  },
  {
  label: 'Insights',
  href: '/admin/insights',
  icon: <BarChart3 className="h-4 w-4" />,
},
  
];

interface SeoSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

function SeoSidebar({
  isCollapsed,
  onToggle,
  pathname,
  isMobileMenuOpen,
  onMobileMenuClose,
}: SeoSidebarProps) {
  const isActive = (href: string) => {
    if (href === '/admin/seo') return pathname === href;
    return pathname?.startsWith(href) || pathname === href;
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-background/95 backdrop-blur-xl border-r border-border/40 shadow-xl',
        isCollapsed ? 'w-16' : 'w-64',
      )}
    >
      <div className="p-4 border-b border-border/40 flex items-center justify-between bg-background/80">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <Search className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-foreground">
                SEO Center
              </span>
              <span className="text-[10px] text-muted-foreground font-medium">
                Search optimization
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
              isCollapsed ? 'rotate-90' : 'rotate-0',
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

      <ScrollArea className="flex-1 px-3 py-4 bg-background/50">
        <div className="space-y-1.5">
          {SEO_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileMenuClose}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium',
                  active
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold'
                    : 'text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent',
                  isCollapsed && 'justify-center px-2',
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
                            : 'bg-muted/50 text-muted-foreground border-border/30',
                        )}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border/40 bg-background/80">
        <Link href="/admin">
          <Button
            variant="ghost"
            size="sm"
            className="w-full gap-2 rounded-xl text-xs font-medium justify-start"
          >
            <Globe className="h-3.5 w-3.5" />
            {!isCollapsed && <span>Back to Admin</span>}
          </Button>
        </Link>
      </div>
    </aside>
  );
}

export default function SeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuCloseRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/sign-in');
      return;
    }
    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      router.push('/');
    }
  }, [user, authLoading, isAdmin, router, addError]);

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
            <Search className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold tracking-wide text-foreground">
            Loading SEO Center...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const pathSegments = pathname?.split('/').filter(Boolean) || [];
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { href, label };
  });

  return (
    <div className="flex min-h-screen bg-background relative overflow-x-hidden">
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out lg:translate-x-0',
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <SeoSidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
          isCollapsed ? 'lg:ml-16' : 'lg:ml-64',
        )}
      >
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/95 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="hidden sm:flex items-center gap-2 text-sm font-medium">
                <Link
                  href="/admin/seo"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  SEO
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

            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className="gap-1.5 text-foreground border-border/40 bg-background/60"
              >
                <Activity className="h-3 w-3 text-primary" />
                <span className="hidden sm:inline">SEO Center</span>
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
