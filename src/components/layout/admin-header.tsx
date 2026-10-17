// src/components/layout/admin-header.tsx

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  GraduationCap,
  Newspaper,
  BarChart3,
  MoreHorizontal,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Settings,
  Globe,
  Tag,
  CreditCard,
  Sparkles,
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
// NAV CONFIGURATION
// =============================================

interface NavEntry {
  label: string;
  href: string;
  icon: React.ReactNode;
  /** Match logic: exact pathname OR pathname starts with `${href}/`. */
  exact?: boolean;
}

interface MoreEntry {
  label: string;
  href: string;
  icon: React.ReactNode;
  description?: string;
}

const PRIMARY_NAV: NavEntry[] = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: <LayoutDashboard className="h-4 w-4" />,
    exact: true,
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
    label: 'Academy',
    href: '/admin/academy',
    icon: <GraduationCap className="h-4 w-4" />,
  },
  {
    label: 'Blog',
    href: '/admin/blog',
    icon: <Newspaper className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/admin/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
];

const MORE_NAV: MoreEntry[] = [
  {
    label: 'Categories',
    href: '/admin/categories',
    icon: <Tag className="h-4 w-4" />,
    description: 'Job and content categories',
  },
  {
    label: 'Countries',
    href: '/admin/countries',
    icon: <Globe className="h-4 w-4" />,
    description: 'Supported countries and eligibility',
  },
  {
    label: 'Referrals',
    href: '/admin/referrals',
    icon: <Sparkles className="h-4 w-4" />,
    description: 'Referral codes and conversions',
  },
  {
    label: 'Subscriptions',
    href: '/admin/subscriptions',
    icon: <CreditCard className="h-4 w-4" />,
    description: 'Plans and billing',
  },
  {
    label: 'Talent Pool',
    href: '/admin/talent-pool',
    icon: <Users className="h-4 w-4" />,
    description: 'Opted-in talent directory',
  },
  {
    label: 'Page Visibility',
    href: '/admin/page-visibility',
    icon: <ShieldCheck className="h-4 w-4" />,
    description: 'Toggle public page availability',
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: <Settings className="h-4 w-4" />,
    description: 'Platform configuration',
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
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// =============================================
// COMPONENT
// =============================================

export function AdminHeader() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when the mobile drawer is open.
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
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

  // Which "More" entries are currently active — highlight the trigger.
  const moreIsActive = useMemo(
    () => MORE_NAV.some((entry) => isActive(pathname, entry.href)),
    [pathname]
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          {/* ---------------- Left: brand + hamburger ---------------- */}
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9 -ml-1 rounded-xl"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Link
              href="/admin"
              className="flex items-center gap-2.5 shrink-0"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg shadow-primary/30">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-extrabold tracking-tight text-foreground">
                  AI Seeker
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] font-semibold border-primary/30 text-primary bg-primary/5"
                >
                  Admin
                </Badge>
              </div>
            </Link>
          </div>

          {/* ---------------- Center: primary nav ---------------- */}
          <nav
            className="hidden lg:flex items-center gap-0.5 rounded-2xl border border-border/50 bg-muted/30 p-1"
            aria-label="Admin navigation"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(pathname, item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
                    active
                      ? 'bg-background text-primary shadow-sm border border-border/60'
                      : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* More ▾ */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
                    moreIsActive
                      ? 'bg-background text-primary shadow-sm border border-border/60'
                      : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
                  )}
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span>More</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  More Admin Sections
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {MORE_NAV.map((entry) => (
                  <DropdownMenuItem key={entry.href} asChild>
                    <Link
                      href={entry.href}
                      className="flex items-start gap-2.5 cursor-pointer"
                    >
                      <span className="mt-0.5 text-muted-foreground">
                        {entry.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium leading-tight">
                          {entry.label}
                        </div>
                        {entry.description && (
                          <div className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                            {entry.description}
                          </div>
                        )}
                      </div>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* ---------------- Right: view site + user ---------------- */}
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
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
                  className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-2 py-1.5 hover:bg-background transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary text-xs font-bold">
                    {initial}
                  </div>
                  <div className="hidden md:flex flex-col items-start leading-tight">
                    <span className="text-xs font-semibold text-foreground max-w-[140px] truncate">
                      {displayName}
                    </span>
                    <span className="text-[10px] text-muted-foreground max-w-[140px] truncate">
                      {displayEmail}
                    </span>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col">
                  <span className="text-sm font-semibold truncate">
                    {displayName}
                  </span>
                  <span className="text-[11px] text-muted-foreground font-normal truncate">
                    {displayEmail}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                    My Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/admin/settings"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    void signOut();
                  }}
                  className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* ---------------- Mobile drawer ---------------- */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-background border-r border-border/60 shadow-2xl flex flex-col">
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
                    className="text-[10px] font-semibold border-primary/30 text-primary bg-primary/5"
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

            {/* Drawer body */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {PRIMARY_NAV.map((item) => {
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

              <div className="pt-3 mt-3 border-t border-border/60">
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  More
                </div>
                {MORE_NAV.map((entry) => {
                  const active = isActive(pathname, entry.href);
                  return (
                    <Link
                      key={entry.href}
                      href={entry.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground/80 hover:bg-accent/60 hover:text-foreground'
                      )}
                    >
                      {entry.icon}
                      <span className="flex-1">{entry.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Drawer footer */}
            <div className="border-t border-border/60 p-3 space-y-2">
              <Button
                asChild
                variant="outline"
                className="w-full justify-start h-10 gap-2 text-sm"
                onClick={() => setMobileOpen(false)}
              >
                <Link href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  View Public Site
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-10 gap-2 text-sm text-destructive hover:text-destructive"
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
