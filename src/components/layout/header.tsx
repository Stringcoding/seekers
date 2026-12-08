'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import {
  Briefcase,
  ContactRound,
  Clock,
  Building2,
  GraduationCap,
  Newspaper,
  LogIn,
  UserPlus,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  MapPin,
  Crown,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { CountrySelector } from '@/components/country/country-selector';
import { formatCountryDisplay } from '@/lib/utils/country';

export const Header = () => {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const { selectedCountry, isWorldwide } = useCountry();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
      href: '/contact',
      label: 'contact',
      icon: <ContactRound className="h-4 w-4" />,
      description: 'contact us 24/7',
      badge: null,
    },
    {
      href: '/jobs',
      label: 'Jobs',
      icon: <Briefcase className="h-4 w-4" />,
      description: 'Browse all AI training opportunities',
      badge: null,
    },
    {
      href: '/one-time-gigs',
      label: 'Gigs',
      icon: <Clock className="h-4 w-4" />,
      description: 'Short-term tasks & micro-projects',
      badge: 'Hot',
    },
    {
      href: '/full-time-roles',
      label: 'Full-Time',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Permanent AI & annotation roles',
      badge: null,
    },
    {
      href: '/companies',
      label: 'Companies',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Top AI labs & hiring platforms',
      badge: null,
    },
    {
      href: '/academy',
      label: 'Academy',
      icon: <GraduationCap className="h-4 w-4" />,
      description: 'Guides & prompt training courses',
      badge: 'Free',
    },
    {
      href: '/academy/subscriptions',
      label: 'Subscriptions',
      icon: <Crown className="h-4 w-4" />,
      description: 'Premium learning plans & certifications',
      badge: 'Premium',
    },
    {
      href: '/blog',
      label: 'Blog',
      icon: <Newspaper className="h-4 w-4" />,
      description: 'Latest insights & news',
      badge: null,
    },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === href;
    return pathname?.startsWith(href);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-background/80 backdrop-blur-2xl border-b border-white/10 dark:border-white/5 shadow-lg shadow-black/5 py-2 md:py-2.5'
            : 'bg-background/40 backdrop-blur-md border-b border-transparent py-3.5 md:py-4'
        )}
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between h-12 md:h-14">
            {/* Brand Logo */}
            <Link
              href="/"
              aria-label="AI Seeker — Home"
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 shrink-0"
            >
              <Image
                src="/logoseeker.png"
                alt="AI Seeker"
                width={120}
                height={40}
                priority
                sizes="(max-width: 640px) 90px, (max-width: 1024px) 110px, 120px"
                className="h-8 w-auto sm:h-9 md:h-10 max-w-[90px] sm:max-w-[110px] md:max-w-[120px] object-contain transition-transform duration-200 group-hover:scale-105 will-change-transform"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center gap-1 bg-muted/40 border border-white/10 dark:border-white/5 p-1.5 rounded-full backdrop-blur-xl shadow-inner"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const active = isActive(item.href);
                const isSubscriptions = item.href === '/academy/subscriptions';

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'relative px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 group flex items-center gap-2',
                      active
                        ? isSubscriptions
                          ? 'text-amber-500 bg-amber-500/10 shadow-md shadow-amber-500/20 font-semibold border border-amber-500/30'
                          : 'text-primary bg-background shadow-md shadow-primary/10 font-semibold border border-primary/20'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
                    )}
                  >
                    <span
                      className={cn(
                        'transition-colors',
                        active
                          ? isSubscriptions
                            ? 'text-amber-500'
                            : 'text-primary'
                          : 'text-muted-foreground group-hover:text-foreground'
                      )}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>

                    {item.badge && (
                      <Badge
                        className={cn(
                          'text-[9px] px-1.5 py-0.2 font-semibold h-4 border',
                          isSubscriptions
                            ? 'bg-amber-500/20 text-amber-500 border-amber-500/30'
                            : 'bg-primary/15 text-primary border-primary/20'
                        )}
                      >
                        {item.badge}
                      </Badge>
                    )}

                    {/* Active Bottom Dot */}
                    {active && (
                      <span
                        className={cn(
                          'absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full animate-pulse shadow-sm',
                          isSubscriptions
                            ? 'bg-amber-500 shadow-amber-500'
                            : 'bg-primary shadow-primary'
                        )}
                      />
                    )}

                    {/* Tooltip on Hover */}
                    <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none text-[11px] font-medium text-foreground bg-popover/90 backdrop-blur-xl border border-white/10 px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap z-50 translate-y-1 group-hover:translate-y-0">
                      {item.description}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Actions */}
            <div className="flex items-center gap-2.5 md:gap-3">
              {/* Country Selector - Desktop */}
              <div className="hidden md:block">
                <CountrySelector />
              </div>

              <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-white/10 dark:border-white/5">
                {loading ? (
                  <div className="h-9 w-24 animate-pulse bg-muted/60 rounded-xl" />
                ) : user ? (
                  <>
                    <Button
                      asChild
                      className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-md shadow-primary/25 h-9 font-semibold gap-1.5 transition-all"
                    >
                      <Link href="/dashboard">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Dashboard
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSignOut}
                      className="text-xs h-9 border-border/80 text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive/10 gap-1.5 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="text-xs text-muted-foreground hover:text-foreground h-9 gap-1.5 hover:bg-muted/60"
                    >
                      <Link href="/sign-in">
                        <LogIn className="h-3.5 w-3.5" />
                        Sign In
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      asChild
                      className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-md shadow-primary/25 h-9 font-semibold gap-1.5 transition-all"
                    >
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
                className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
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

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-md z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Content Panel */}
      <div
        className={cn(
          'fixed top-[56px] sm:top-[60px] md:top-[68px] left-0 right-0 z-40 bg-background/95 backdrop-blur-2xl border-b border-white/10 dark:border-white/5 shadow-2xl lg:hidden transition-all duration-300 ease-in-out overflow-hidden rounded-b-3xl',
          mobileMenuOpen
            ? 'max-h-[85vh] opacity-100 py-5'
            : 'max-h-0 opacity-0 py-0 border-none'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="container mx-auto px-4 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin scrollbar-thumb-muted">
          {/* Mobile Country Selector */}
          <div className="border-b border-white/10 dark:border-white/5 pb-4 mb-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <MapPin className="h-3 w-3" />
              Browse by Country
            </p>
            <CountrySelector />
          </div>

          <div className="grid gap-1.5">
            {navItems.map((item) => {
              const active = isActive(item.href);
              const isSubscriptions = item.href === '/academy/subscriptions';

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-2xl transition-all duration-200 text-xs font-medium group',
                    active
                      ? isSubscriptions
                        ? 'bg-amber-500/15 text-amber-500 font-semibold shadow-sm shadow-amber-500/10 border border-amber-500/20'
                        : 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                      : 'text-foreground hover:bg-muted/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'p-2 rounded-xl transition-all duration-200 flex-shrink-0',
                        active
                          ? isSubscriptions
                            ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-105'
                            : 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105'
                          : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted'
                      )}
                    >
                      {item.icon}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-2 font-semibold">
                        <span
                          className={cn(
                            'truncate',
                            active && isSubscriptions ? 'text-amber-500' : ''
                          )}
                        >
                          {item.label}
                        </span>
                        {item.badge && (
                          <Badge
                            className={cn(
                              'text-[9px] px-1.5 py-0.5 font-semibold h-4',
                              isSubscriptions
                                ? 'bg-amber-500/20 text-amber-500 border-amber-500/30'
                                : 'bg-primary/15 text-primary border-primary/20'
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground font-medium truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5',
                      active && isSubscriptions
                        ? 'text-amber-500'
                        : active
                          ? 'text-primary'
                          : ''
                    )}
                  />
                </Link>
              );
            })}
          </div>

          {/* Mobile Auth Actions */}
          <div className="pt-3 border-t border-white/10 dark:border-white/5 space-y-2.5">
            {loading ? (
              <div className="h-10 w-full animate-pulse bg-muted/60 rounded-xl" />
            ) : user ? (
              <>
                <Button
                  asChild
                  className="w-full justify-center h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs gap-2 shadow-md shadow-primary/25"
                >
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard Workspace
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSignOut}
                  className="w-full justify-center h-10 border-border text-xs text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive/10 gap-2 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  asChild
                  className="w-full justify-center h-10 border-border font-medium text-xs gap-2 hover:bg-muted/60 transition-colors"
                >
                  <Link href="/sign-in">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Link>
                </Button>
                <Button
                  asChild
                  className="w-full justify-center h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs gap-2 shadow-md shadow-primary/25"
                >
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
