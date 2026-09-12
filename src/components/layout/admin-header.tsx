'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
WrenchOff,
Crown,
  Shield,
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Layers,
  Settings,
  TrendingUp,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Globe, // ✅ Added Globe icon for Countries
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

export const AdminHeader = () => {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { addSuccess } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ✅ Updated navItems with Countries
  const navItems = [
    { href: '/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
    { href: '/admin/jobs', label: 'Jobs', icon: <Briefcase className="h-4 w-4" /> },
    { href: '/admin/companies', label: 'Companies', icon: <Building2 className="h-4 w-4" /> },
    { href: '/admin/categories', label: 'Categories', icon: <Layers className="h-4 w-4" /> },
    { href: '/admin/countries', label: 'Countries', icon: <Globe className="h-4 w-4" /> }, // ✅ NEW
 { href: '/admin/page-visibility', label: 'Coming-soon', icon: <WrenchOff className="h-4 w-4" /> }, // ✅ NEW
    { href: '/admin/referrals', label: 'Referrals', icon: <TrendingUp className="h-4 w-4" /> },

{ href: '/admin/subscriptions', label: 'Subscriptions', icon: <Crown className="h-4 w-4" /> },
    { href: '/admin/analytics', label: 'Analytics', icon: <TrendingUp className="h-4 w-4" /> },
    { href: '/admin/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      addSuccess('Logged out successfully');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === href;
    return pathname?.startsWith(href);
  };

  if (!mounted) return null;

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-background/95 backdrop-blur-md border-b shadow-sm py-1.5'
            : 'bg-background/80 backdrop-blur-sm py-3'
        )}
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between h-12 md:h-14">

            {/* Logo */}
            <Link
              href="/admin"
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-md shadow-primary/20 group-hover:shadow-primary/40 transition-all group-hover:scale-105">
                <Shield className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-base md:text-lg font-black tracking-tight text-foreground leading-none">
                  Admin<span className="text-primary">Panel</span>
                </span>
                <span className="text-[8px] md:text-[10px] font-semibold text-muted-foreground tracking-widest uppercase mt-0.5">
                  Dashboard
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 bg-muted/30 border border-border/50 p-0.5 rounded-full backdrop-blur-md">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'relative px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 flex items-center gap-1.5',
                      active
                        ? 'text-primary bg-background shadow-xs font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                    )}
                  >
                    <span className={cn('transition-colors', active ? 'text-primary' : 'text-muted-foreground')}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              <Badge className="bg-primary/10 text-primary border-primary/20 font-medium text-[10px] hidden sm:flex">
                <Shield className="h-3 w-3 mr-1" />
                Admin
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5 text-xs h-9"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={cn(
          'fixed top-[52px] md:top-[60px] left-0 right-0 z-40 bg-background border-b shadow-xl lg:hidden transition-all duration-300 ease-in-out overflow-hidden',
          mobileMenuOpen ? 'max-h-[85vh] opacity-100 py-4' : 'max-h-0 opacity-0 py-0 border-none'
        )}
      >
        <div className="container mx-auto px-4 space-y-2 max-h-[75vh] overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl transition-colors text-sm font-medium',
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground hover:bg-muted/60'
                )}
              >
                <span className={active ? 'text-primary' : 'text-muted-foreground'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <ChevronRight className={cn('h-4 w-4 ml-auto', active ? 'text-primary' : 'text-muted-foreground/60')} />
              </Link>
            );
          })}
          <div className="pt-3 border-t">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-center text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminHeader;