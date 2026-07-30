'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Briefcase,
  Clock,
  Building2,
  GraduationCap,
  Newspaper,
  Sparkles,
  LogIn,
  UserPlus,
  ChevronRight,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';

export const Header = () => {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll detection for sticky header shadow and blur
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is active
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const navItems = [
    {
      href: '/jobs',
      label: 'Jobs',
      icon: <Briefcase className="h-4 w-4" />,
      description: 'Browse all AI training opportunities',
      badge: null
    },
    {
      href: '/one-time-gigs',
      label: 'Gigs',
      icon: <Clock className="h-4 w-4" />,
      description: 'Short-term tasks & micro-projects',
      badge: 'Hot'
    },
    {
      href: '/full-time-roles',
      label: 'Full-Time',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Permanent AI & annotation roles',
      badge: null
    },
    {
      href: '/companies',
      label: 'Companies',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Top AI labs & hiring platforms',
      badge: null
    },
    {
      href: '/academy',
      label: 'Academy',
      icon: <GraduationCap className="h-4 w-4" />,
      description: 'Guides & prompt training courses',
      badge: 'Free'
    },
    {
      href: '/blog',
      label: 'Blog',
      icon: <Newspaper className="h-4 w-4" />,
      description: 'Latest insights & news',
      badge: null
    },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === href;
    return pathname?.startsWith(href);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  // Get user's display name or fallback
  const getUserDisplayName = () => {
    if (!user) return null;
    return user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
  };

  // Get user's avatar initial
  const getUserInitial = () => {
    if (!user) return 'U';
    const name = getUserDisplayName();
    return name?.charAt(0).toUpperCase() || 'U';
  };

  if (!mounted) return null;

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-background/85 backdrop-blur-md border-b shadow-xs py-1.5'
            : 'bg-background/40 backdrop-blur-xs py-3'
        )}
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between h-12 md:h-16">

            {/* Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
            >
              <div className="relative flex items-center justify-center">
                <div className="w-7 h-7 md:w-9 md:h-9 rounded-xl bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center shadow-md shadow-primary/20 group-hover:shadow-primary/40 transition-all group-hover:scale-105">
                  <Sparkles className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary-foreground" />
                </div>
                <div className="absolute inset-0 rounded-xl bg-primary/20 animate-ping pointer-events-none opacity-20" />
              </div>
              <div className="flex flex-col">
                <span className="text-base md:text-xl font-black tracking-tight text-foreground leading-none">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[8px] md:text-[10px] font-semibold text-muted-foreground tracking-widest uppercase mt-0.5">
                  Job Portal
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 bg-muted/30 border border-border/50 p-1 rounded-full backdrop-blur-md">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 group flex items-center gap-1.5',
                      active
                        ? 'text-primary bg-background shadow-xs font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                    )}
                  >
                    <span className={cn('transition-colors', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>

                    {item.badge && (
                      <Badge className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20 font-medium h-4">
                        {item.badge}
                      </Badge>
                    )}

                    {/* Active Bottom Dot */}
                    {active && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    )}

                    {/* Tooltip on Hover */}
                    <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none text-[11px] text-foreground bg-popover border border-border px-2.5 py-1 rounded-md shadow-md whitespace-nowrap z-50 translate-y-1 group-hover:translate-y-0">
                      {item.description}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              <ThemeToggle />

              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-border/60">
                {loading ? (
                  <div className="h-9 w-24 animate-pulse bg-muted/50 rounded-xl" />
                ) : user ? (
                  <>
                    <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-sm shadow-primary/20 h-9 font-medium gap-1.5">
                      <Link href="/dashboard">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Dashboard
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSignOut}
                      className="text-xs h-9 border-border/60 text-muted-foreground hover:text-destructive hover:border-destructive/30 gap-1.5"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" asChild className="text-xs text-muted-foreground hover:text-foreground h-9 gap-1.5">
                      <Link href="/sign-in">
                        <LogIn className="h-3.5 w-3.5" />
                        Sign In
                      </Link>
                    </Button>
                    <Button size="sm" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-sm shadow-primary/20 h-9 font-medium gap-1.5">
                      <Link href="/sign-up">
                        <UserPlus className="h-3.5 w-3.5" />
                        Get Started
                      </Link>
                    </Button>
                  </>
                )}
              </div>

              {/* Hamburger Button for Mobile */}
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close main menu' : 'Open main menu'}
              >
                <div className="w-5 h-5 flex flex-col justify-center items-center relative">
                  <span
                    className={cn(
                      'block h-0.5 w-5 bg-current rounded-full transition-all duration-300 transform',
                      mobileMenuOpen ? 'rotate-45 absolute' : '-translate-y-1.5'
                    )}
                  />
                  <span
                    className={cn(
                      'block h-0.5 w-5 bg-current rounded-full transition-all duration-300',
                      mobileMenuOpen ? 'opacity-0' : 'opacity-100'
                    )}
                  />
                  <span
                    className={cn(
                      'block h-0.5 w-5 bg-current rounded-full transition-all duration-300 transform',
                      mobileMenuOpen ? '-rotate-45 absolute' : 'translate-y-1.5'
                    )}
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Content */}
      <div
        className={cn(
          'fixed top-[56px] md:top-[64px] left-0 right-0 z-40 bg-background border-b shadow-xl lg:hidden transition-all duration-300 ease-in-out overflow-hidden',
          mobileMenuOpen ? 'max-h-[85vh] opacity-100 py-4' : 'max-h-0 opacity-0 py-0 border-none'
        )}
      >
        <div className="container mx-auto px-4 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl transition-colors text-sm font-medium',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-muted/60'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {item.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold">
                        <span>{item.label}</span>
                        {item.badge && (
                          <Badge className="text-[9px] px-1.5 py-0 bg-primary/20 text-primary border-none">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground font-normal">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
                </Link>
              );
            })}
          </div>

          {/* Mobile Auth Actions */}
          <div className="pt-3 border-t space-y-2">
            {loading ? (
              <div className="h-10 w-full animate-pulse bg-muted/50 rounded-xl" />
            ) : user ? (
              <>
                <Button asChild className="w-full justify-center h-10 bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSignOut}
                  className="w-full justify-center h-10 border-border text-muted-foreground hover:text-destructive hover:border-destructive/30 gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild className="w-full justify-center h-10 border-border gap-2">
                  <Link href="/sign-in">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Link>
                </Button>
                <Button asChild className="w-full justify-center h-10 bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                  <Link href="/sign-up">
                    <UserPlus className="h-4 w-4" />
                    Get Started Free
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;