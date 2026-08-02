'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import {
  X,
  Briefcase,
  Clock,
  Building2,
  GraduationCap,
  Newspaper,
  Home,
  Sparkles,
  LogIn,
  UserPlus,
  ChevronRight,
  BookOpen,
  MessageCircle,
  HelpCircle,
  Shield,
  LayoutDashboard,
  LogOut,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav = ({ isOpen, onClose }: MobileNavProps) => {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();

  // Prevent body scroll when menu is active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const mainNavItems = [
    {
      href: '/',
      label: 'Home',
      icon: <Home className="h-4 w-4" />,
      description: 'Back to homepage',
      badge: null
    },
    {
      href: '/jobs',
      label: 'Jobs',
      icon: <Briefcase className="h-4 w-4" />,
      description: 'Browse all AI training jobs',
      badge: '1.6k+'
    },
    {
      href: '/one-time-gigs',
      label: 'One-Time Gigs',
      icon: <Clock className="h-4 w-4" />,
      description: 'Short-term tasks & micro-projects',
      badge: 'Hot'
    },
    {
      href: '/full-time-roles',
      label: 'Full-Time Roles',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Permanent AI positions',
      badge: null
    },
    {
      href: '/companies',
      label: 'Companies',
      icon: <Building2 className="h-4 w-4" />,
      description: 'Top AI labs & hiring platforms',
      badge: null
    },
  ];

  const secondaryNavItems = [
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
      description: 'Latest AI insights & news',
      badge: null
    },
    {
      href: '/guides',
      label: 'Guides',
      icon: <BookOpen className="h-4 w-4" />,
      description: 'Step-by-step tutorials',
      badge: null
    },
  ];

  const bottomNavItems = [
    { href: '/about', label: 'About', icon: <HelpCircle className="h-3.5 w-3.5" /> },
    { href: '/contact', label: 'Contact', icon: <MessageCircle className="h-3.5 w-3.5" /> },
    { href: '/privacy', label: 'Privacy', icon: <Shield className="h-3.5 w-3.5" /> },
    { href: '/terms', label: 'Terms', icon: <Shield className="h-3.5 w-3.5" /> },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === href;
    return pathname?.startsWith(href);
  };

  return (
    <>
      {/* Backdrop Blur Overlay with Smooth Fade */}
      <div
        className={cn(
          'fixed inset-0 bg-background/80 backdrop-blur-md z-40 transition-opacity duration-300 lg:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Drawer Slide-in Panel */}
      <div
        className={cn(
          'fixed top-0 right-0 h-full w-full max-w-xs bg-background/95 backdrop-blur-2xl z-50 border-l border-white/10 dark:border-white/5 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden flex flex-col',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        {/* Ambient Glow Header Accent */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-white/10 dark:border-white/5 px-4 h-16 flex items-center justify-between flex-shrink-0">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary via-primary/90 to-blue-600 flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-105 transition-transform">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-foreground leading-none font-heading">
                AI<span className="text-primary">Seeker</span>
              </span>
              <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-widest mt-1">
                Job Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-6 py-4 px-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">

          {/* Quick CTA / Auth Block */}
          <div className="px-2">
            <div className="p-3.5 rounded-2xl bg-muted/30 border border-white/10 dark:border-white/5 backdrop-blur-md space-y-2.5 shadow-inner">
              {loading ? (
                <div className="h-9 w-full animate-pulse bg-muted/60 rounded-xl" />
              ) : user ? (
                <>
                  <Button size="sm" asChild className="w-full justify-center bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs h-9 shadow-md shadow-primary/25 transition-all">
                    <Link href="/dashboard" onClick={onClose}>
                      <LayoutDashboard className="h-3.5 w-3.5 mr-2" />
                      Dashboard Workspace
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleSignOut}
                    className="w-full justify-center border-border text-xs h-9 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" asChild className="w-full justify-center bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs h-9 shadow-md shadow-primary/25 transition-all">
                    <Link href="/sign-up" onClick={onClose}>
                      <UserPlus className="h-3.5 w-3.5 mr-2" />
                      Get Started Free
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild className="w-full justify-center border-border text-xs h-9 hover:bg-muted/60 transition-colors">
                    <Link href="/sign-in" onClick={onClose}>
                      <LogIn className="h-3.5 w-3.5 mr-2" />
                      Sign In
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Main Navigation Menu */}
          <div className="px-2 space-y-1.5">
            <div className="text-[10px] font-bold text-muted-foreground/75 uppercase tracking-widest px-3 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Main Menu
            </div>
            {mainNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-xl text-xs font-medium transition-all duration-200 group',
                    active
                      ? 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={cn(
                      'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                      active 
                        ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105' 
                        : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105'
                    )}>
                      {item.icon}
                    </span>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <Badge className="text-[9px] px-1.5 py-0.5 bg-primary/15 text-primary border border-primary/20 font-semibold h-4">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={cn('h-3.5 w-3.5 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5', active && 'text-primary')} />
                </Link>
              );
            })}
          </div>

          {/* Secondary Navigation (Resources) */}
          <div className="px-2 space-y-1.5 pt-3 border-t border-white/10 dark:border-white/5">
            <div className="text-[10px] font-bold text-muted-foreground/75 uppercase tracking-widest px-3 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Resources
            </div>
            {secondaryNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-xl text-xs font-medium transition-all duration-200 group',
                    active
                      ? 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={cn(
                      'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                      active 
                        ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105' 
                        : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105'
                    )}>
                      {item.icon}
                    </span>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <Badge className="text-[9px] px-1.5 py-0.5 bg-primary/15 text-primary border border-primary/20 font-semibold h-4">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={cn('h-3.5 w-3.5 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5', active && 'text-primary')} />
                </Link>
              );
            })}
          </div>

          {/* Live Micro Stats Card */}
          <div className="px-2 pt-2">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-primary/10 via-background to-primary/5 border border-primary/20 space-y-2.5 shadow-lg shadow-primary/5">
              <div className="text-[11px] font-bold text-foreground flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3 w-3 text-primary" />
                  Platform Activity
                </span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse ring-4 ring-emerald-500/20" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                {[
                  { value: '1.6k+', label: 'Jobs' },
                  { value: '10+', label: 'Platforms' },
                  { value: '220+', label: 'Placed' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-background/80 backdrop-blur-md p-2 rounded-xl border border-white/10 dark:border-white/5 shadow-xs">
                    <div className="text-xs font-extrabold text-primary">{stat.value}</div>
                    <div className="text-[9px] text-muted-foreground font-medium mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Footer Links */}
          <div className="px-4 pt-3 pb-8 border-t border-white/10 dark:border-white/5 space-y-3">
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {bottomNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground font-medium transition-colors"
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground/70 font-medium">
              © 2026 AI Seeker. All rights reserved.
            </p>
          </div>

        </div>
      </div>
    </>
  );
};

export default MobileNav;