'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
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
  LogOut,
  Zap,
  Globe,
  MapPin,
  ChevronDown,
  Crown,
  Target,
  Menu
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { CountrySelector } from '@/components/country/country-selector';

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

  // Scroll detection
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
    { href: '/jobs', label: 'Jobs', icon: <Briefcase className="h-4 w-4" />, badge: null },
    { href: '/one-time-gigs', label: 'Gigs', icon: <Clock className="h-4 w-4" />, badge: 'Hot' },
    { href: '/full-time-roles', label: 'Full-Time', icon: <Building2 className="h-4 w-4" />, badge: null },
    { href: '/companies', label: 'Companies', icon: <Building2 className="h-4 w-4" />, badge: null },
    { href: '/academy', label: 'Academy', icon: <GraduationCap className="h-4 w-4" />, badge: 'Free' },
    { href: '/academy/subscriptions', label: 'Subscriptions', icon: <Crown className="h-4 w-4" />, badge: 'Premium' },
    { href: '/blog', label: 'Blog', icon: <Newspaper className="h-4 w-4" />, badge: null },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === href;
    return pathname?.startsWith(href);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (!mounted) return null;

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
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
            >
              <img
                src="/logoseeker.svg"
                alt="AI Seeker Logo"
                className="h-8 w-auto md:h-10 object-contain transition-transform group-hover:scale-105"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 bg-muted/40 border border-white/10 dark:border-white/5 p-1.5 rounded-full backdrop-blur-xl shadow-inner" aria-label="Main navigation">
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
                    <span className={cn(
                      'transition-colors',
                      active 
                        ? isSubscriptions 
                          ? 'text-amber-500' 
                          : 'text-primary' 
                        : 'text-muted-foreground group-hover:text-foreground'
                    )}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Country Selector - Desktop only */}
              <div className="hidden md:block">
                <CountrySelector />
              </div>

              <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-white/10 dark:border-white/5">
                {loading ? (
                  <div className="h-9 w-24 animate-pulse bg-muted/60 rounded-xl" />
                ) : user ? (
                  <>
                    <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-md shadow-primary/25 h-9 font-semibold gap-1.5 transition-all">
                      <Link href="/dashboard">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Dashboard
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" asChild className="text-xs text-muted-foreground hover:text-foreground h-9 gap-1.5 hover:bg-muted/60">
                      <Link href="/sign-in">Sign In</Link>
                    </Button>
                    <Button size="sm" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shadow-md shadow-primary/25 h-9 font-semibold gap-1.5 transition-all">
                      <Link href="/sign-up">Get Started</Link>
                    </Button>
                  </>
                )}
              </div>

              {/* 🟢 MOBILE MENU BUTTON (Clearly visible) */}
              <button
                type="button"
                className="flex lg:hidden items-center justify-center h-10 w-10 rounded-xl border border-border bg-background/50 text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary transition-colors shadow-sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 🟢 MOBILE MENU DRAWER (Full screen overlay) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm bg-background shadow-2xl transition-transform duration-300 ease-in-out lg:hidden flex flex-col',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Header inside drawer */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border/40">
          <span className="text-lg font-bold tracking-tight">Menu</span>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {/* Mobile Country Selector */}
          <div className="px-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <MapPin className="h-3 w-3" /> Browse by Country
            </p>
            <CountrySelector />
          </div>

          {/* Navigation */}
          <div className="space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-all',
                    active
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <Badge className="text-[10px] bg-primary/15 text-primary border-primary/20">{item.badge}</Badge>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Auth Actions */}
          <div className="pt-4 border-t border-border/40 space-y-2">
            {loading ? (
              <div className="h-10 w-full animate-pulse bg-muted rounded-xl" />
            ) : user ? (
              <>
                <Button asChild className="w-full h-11 rounded-xl font-bold">
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                  </Link>
                </Button>
                <Button variant="outline" onClick={handleSignOut} className="w-full h-11 rounded-xl font-bold text-destructive hover:bg-destructive/10">
                  <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button asChild className="w-full h-11 rounded-xl font-bold">
                  <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)}>
                    <UserPlus className="mr-2 h-4 w-4" /> Get Started
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full h-11 rounded-xl font-bold">
                  <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                    <LogIn className="mr-2 h-4 w-4" /> Sign In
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
