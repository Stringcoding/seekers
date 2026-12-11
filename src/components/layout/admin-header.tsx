// src/components/layout/admin-header.tsx

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Newspaper,
  MessageCircle,
  NotebookPen,
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Layers,
  Globe,
  WrenchOff,
  TrendingUp,
  Crown,
  BarChart3,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  User as UserIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// NAVIGATION
// =============================================

interface NavEntry {
  label: string;
  href: string;
  icon: React.ReactNode;
  exact?: boolean;
}

const NAV_ITEMS: NavEntry[] = [
  {
    label: 'Overview',
    href: '/admin',
    icon: <LayoutDashboard className="h-4 w-4" />,
    exact: true,
  },
  {
    label: 'Academy',
    href: '/admin/academy',
    icon: <NotebookPen className="h-4 w-4" />,
  },
  {
    label: 'Blog',
    href: '/admin/blog',
    icon: <Newspaper className="h-4 w-4" />,
  },
  {
    label: 'Users',
    href: '/admin/users',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Jobs',
    href: '/admin/jobs',
    icon: <Briefcase className="h-4 w-4" />,
  },
  {
    label: 'Companies',
    href: '/admin/companies',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: 'Categories',
    href: '/admin/categories',
    icon: <Layers className="h-4 w-4" />,
  },
  {
    label: 'Countries',
    href: '/admin/countries',
    icon: <Globe className="h-4 w-4" />,
  },
  {
    label: 'Coming-soon',
    href: '/admin/page-visibility',
    icon: <WrenchOff className="h-4 w-4" />,
  },
    {
    label: 'Support-Tickets',
    href: '/admin/support',
    icon: <MessageCircle className="h-4 w-4" />,
  },
  {
    label: 'Referrals',
    href: '/admin/referrals',
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    label: 'Subscriptions',
    href: '/admin/subscriptions',
    icon: <Crown className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/admin/seo',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: <Settings className="h-4 w-4" />,
  },
];

// =============================================
// HELPERS
// =============================================

function isActive(
  pathname: string | null,
  href: string,
  exact = false
): boolean {
  if (!pathname) return false;

  // 🟢 FIX: Translate the secret URL to the internal folder path
  // so the navigation links highlight correctly
  const normalizedPath = pathname.replace('/control-center', '/admin');

  if (exact) {
    return normalizedPath === href;
  }

  return normalizedPath === href || normalizedPath.startsWith(`${href}/`);
}

// =============================================
// HEADER
// =============================================

export function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const displayName = useMemo(() => {
    const meta = user?.user_metadata as
      | { full_name?: string; name?: string }
      | undefined;

    return meta?.full_name || meta?.name || user?.email || 'Admin';
  }, [user]);

  const displayEmail = user?.email ?? '';
  const initial = displayName.charAt(0).toUpperCase() || 'A';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: brand + hamburger */}
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="-ml-1 h-9 w-9 rounded-xl lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Link href="/admin" className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/30">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-extrabold tracking-tight text-foreground sm:inline">
                  AI Seeker
                </span>

                <Badge
                  variant="outline"
                  className="border-primary/30 bg-primary/5 text-[10px] font-semibold text-primary"
                >
                  Admin
                </Badge>
              </div>
            </Link>
          </div>

          {/* Center: desktop navigation */}
          <nav
            className="hidden items-center gap-0.5 overflow-x-auto rounded-2xl border border-border/50 bg-muted/30 p-1 xl:flex"
            aria-label="Admin navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href, item.exact);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all',
                    active
                      ? 'border border-border/60 bg-background text-primary shadow-sm'
                      : 'text-muted-foreground hover:bg-background/60 hover:text-foreground'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: view site + user menu */}
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden md:inline">View Site</span>
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-2 py-1.5 transition-colors hover:bg-background"
                  aria-label="Open account menu"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                    {initial}
                  </div>

                  <div className="hidden flex-col items-start leading-tight md:flex">
                    <span className="max-w-[140px] truncate text-xs font-semibold text-foreground">
                      {displayName}
                    </span>

                    <span className="max-w-[140px] truncate text-[10px] text-muted-foreground">
                      {displayEmail}
                    </span>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col">
                  <span className="truncate text-sm font-semibold">
                    {displayName}
                  </span>

                  <span className="truncate text-[11px] font-normal text-muted-foreground">
                    {displayEmail}
                  </span>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="flex cursor-pointer items-center gap-2"
                  onClick={() => router.push('/dashboard')}
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  My Dashboard
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="flex cursor-pointer items-center gap-2"
                  onClick={() => router.push('/admin/settings')}
                >
                  <Settings className="h-3.5 w-3.5" />
                  Settings
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => {
                    void signOut();
                  }}
                  className="flex cursor-pointer items-center gap-2 text-destructive focus:text-destructive"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col border-r border-border/60 bg-background shadow-2xl">
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
              <Link
                href="/admin"
                className="flex items-center gap-2.5"
                onClick={() => setMobileOpen(false)}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/30">
                  <ShieldCheck className="h-4 w-4 text-white" />
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-foreground">
                    AI Seeker
                  </span>

                  <Badge
                    variant="outline"
                    className="border-primary/30 bg-primary/5 text-[10px] font-semibold text-primary"
                  >
                    Admin
                  </Badge>
                </div>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-xl"
                onClick={() => setMobileOpen(false)}
                aria-label="Close admin menu"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Drawer navigation */}
            <div className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href, item.exact);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground/80 hover:bg-accent/60 hover:text-foreground'
                    )}
                  >
                    {item.icon}

                    <span className="flex-1">{item.label}</span>

                    <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                  </Link>
                );
              })}
            </div>

            {/* Drawer actions */}
            <div className="space-y-2 border-t border-border/60 p-3">
              <Button
                asChild
                variant="outline"
                className="h-10 w-full justify-start gap-2 text-sm"
                onClick={() => setMobileOpen(false)}
              >
                <Link href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  View Public Site
                </Link>
              </Button>

              <Button
                variant="outline"
                className="h-10 w-full justify-start gap-2 text-sm text-destructive hover:text-destructive"
                onClick={() => {
                  setMobileOpen(false);
                  void signOut();
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminHeader;
