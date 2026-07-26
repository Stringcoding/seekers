'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  User,
  Briefcase,
  Bookmark,
  Clock,
  Users,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Award,
  FileText,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';

interface SidebarProps {
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({ isMobile = false, isOpen = true, onClose }: SidebarProps) => {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Load collapsed state from localStorage on desktop
  useEffect(() => {
    if (!isMobile) {
      const saved = localStorage.getItem('sidebar-collapsed');
      if (saved) {
        try {
          setCollapsed(JSON.parse(saved));
        } catch (e) {
          console.error('Failed to parse sidebar preference', e);
        }
      }
    }
  }, [isMobile]);

  // Lock body scroll on mobile overlay view
  useEffect(() => {
    if (isMobile && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobile, isOpen]);

  // Toggle collapsed mode
  const toggleCollapse = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(newState));
  };

  const mainNavItems = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
      active: pathname === '/dashboard'
    },
    {
      href: '/dashboard/profile',
      label: 'Profile',
      icon: <User className="h-4 w-4" />,
      active: pathname?.startsWith('/dashboard/profile')
    },
    {
      href: '/dashboard/saved-jobs',
      label: 'Saved Jobs',
      icon: <Bookmark className="h-4 w-4" />,
      active: pathname === '/dashboard/saved-jobs',
      badge: '12'
    },
    {
      href: '/dashboard/applications',
      label: 'Applications',
      icon: <FileText className="h-4 w-4" />,
      active: pathname === '/dashboard/applications',
      badge: '3'
    },
    {
      href: '/dashboard/talent-pool',
      label: 'Talent Pool',
      icon: <Users className="h-4 w-4" />,
      active: pathname === '/dashboard/talent-pool',
      badge: 'Opt-in',
      badgeVariant: 'amber'
    },
  ];

  const secondaryNavItems = [
    {
      href: '/jobs',
      label: 'Browse Jobs',
      icon: <Briefcase className="h-4 w-4" />,
      active: pathname?.startsWith('/jobs')
    },
    {
      href: '/one-time-gigs',
      label: 'One-Time Gigs',
      icon: <Clock className="h-4 w-4" />,
      active: pathname?.startsWith('/one-time-gigs')
    },
    {
      href: '/academy',
      label: 'Academy',
      icon: <Sparkles className="h-4 w-4" />,
      active: pathname?.startsWith('/academy')
    },
  ];

  const bottomNavItems = [
    {
      href: '/dashboard/settings',
      label: 'Settings',
      icon: <Settings className="h-4 w-4" />,
      active: pathname === '/dashboard/settings'
    },
    {
      href: '/help',
      label: 'Help & Support',
      icon: <HelpCircle className="h-4 w-4" />,
      active: pathname === '/help'
    },
  ];

  const showCollapsed = collapsed && !isHovering && !isMobile;

  const SidebarContent = () => (
    <div className="flex flex-col h-full relative select-none">

      {/* Sidebar Header / Branding */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b flex-shrink-0 transition-all duration-200',
        showCollapsed ? 'justify-center' : 'justify-between'
      )}>
        {!showCollapsed ? (
          <>
            <Link
              href="/dashboard"
              onClick={isMobile ? onClose : undefined}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center shadow-md shadow-primary/20">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-tight text-foreground leading-none">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">
                  Dashboard
                </span>
              </div>
            </Link>

            {isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </Button>
            ) : (
              <button
                onClick={toggleCollapse}
                className="p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </>
        ) : (
          <button
            onClick={toggleCollapse}
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center shadow-md shadow-primary/20 hover:scale-105 transition-transform"
            aria-label="Expand sidebar"
            title="Expand Sidebar"
          >
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </button>
        )}
      </div>

      {/* User Info Bar */}
      <div className={cn(
        'p-3.5 border-b bg-muted/20 transition-all duration-200',
        showCollapsed ? 'flex justify-center' : 'flex items-center gap-3'
      )}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center text-primary-foreground font-bold text-xs shadow-md shadow-primary/20 border border-background">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full ring-1 ring-emerald-500/30"
            title="Online"
          />
        </div>
        {!showCollapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-foreground truncate">
              {user?.email?.split('@')[0] || 'User Profile'}
            </div>
            <div className="text-[10px] text-muted-foreground truncate">
              {user?.email || 'user@example.com'}
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Menu */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">

        {/* Main Section */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider px-2 mb-1.5">
              Main Menu
            </div>
          )}
          <nav className="space-y-1" role="navigation" aria-label="Main navigation">
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onClose : undefined}
                className={cn(
                  'flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 group relative',
                  item.active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
                  showCollapsed && 'justify-center px-0'
                )}
                title={showCollapsed ? item.label : undefined}
              >
                {/* Active Indicator Bar */}
                {item.active && !showCollapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full" />
                )}

                <span className={cn(
                  'p-1.5 rounded-lg transition-colors flex-shrink-0',
                  item.active ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted'
                )}>
                  {item.icon}
                </span>

                {!showCollapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <Badge
                        className={cn(
                          'text-[9px] px-1.5 py-0 h-4 border-none font-medium',
                          item.badgeVariant === 'amber'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-primary/15 text-primary'
                        )}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}

                {showCollapsed && item.badge && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Quick Access Section */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider px-2 mb-1.5">
              Explore Platform
            </div>
          )}
          <nav className="space-y-1" role="navigation" aria-label="Explore platform navigation">
            {secondaryNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onClose : undefined}
                className={cn(
                  'flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 group relative',
                  item.active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
                  showCollapsed && 'justify-center px-0'
                )}
                title={showCollapsed ? item.label : undefined}
              >
                <span className={cn(
                  'p-1.5 rounded-lg transition-colors flex-shrink-0',
                  item.active ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted'
                )}>
                  {item.icon}
                </span>
                {!showCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>

        {/* Upgrade Access Banner */}
        {!showCollapsed && (
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
                <Award className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-foreground">Pro Talent Access</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-snug">
              Boost profile visibility and skip placement queues.
            </p>
            <Button size="sm" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-7 rounded-lg font-medium shadow-xs">
              Upgrade Account
            </Button>
          </div>
        )}

      </div>

      {/* Bottom Sticky Links */}
      <div className="p-3 border-t bg-background/90 backdrop-blur-sm space-y-1 flex-shrink-0">
        {bottomNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={isMobile ? onClose : undefined}
            className={cn(
              'flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 group',
              item.active
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
              showCollapsed && 'justify-center px-0'
            )}
            title={showCollapsed ? item.label : undefined}
          >
            <span className={cn(
              'p-1.5 rounded-lg transition-colors flex-shrink-0',
              item.active ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted'
            )}>
              {item.icon}
            </span>
            {!showCollapsed && <span className="truncate">{item.label}</span>}
          </Link>
        ))}

        <button
          onClick={signOut}
          className={cn(
            'w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 text-muted-foreground hover:text-destructive hover:bg-destructive/10 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/50',
            showCollapsed && 'justify-center px-0'
          )}
          title={showCollapsed ? 'Sign Out' : undefined}
        >
          <span className="p-1.5 rounded-lg bg-muted/60 text-muted-foreground group-hover:bg-destructive/20 group-hover:text-destructive transition-colors flex-shrink-0">
            <LogOut className="h-4 w-4" />
          </span>
          {!showCollapsed && <span className="truncate">Sign Out</span>}
        </button>
      </div>

    </div>
  );

  // Mobile Drawer Overlay Mode
  if (isMobile) {
    return (
      <>
        {/* Backdrop overlay */}
        <div
          className={cn(
            'fixed inset-0 bg-background/60 backdrop-blur-sm z-40 transition-opacity duration-300 lg:hidden',
            isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          )}
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Sliding Panel */}
        <div
          className={cn(
            'fixed top-0 left-0 h-full w-[280px] bg-background border-r z-50 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden',
            isOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <SidebarContent />
        </div>
      </>
    );
  }

  // Desktop Collapsible View
  return (
    <aside
      className={cn(
        'sticky top-0 h-screen bg-background border-r transition-all duration-300 ease-in-out flex-shrink-0 z-20',
        collapsed && !isHovering ? 'w-[72px]' : 'w-[260px]'
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      role="complementary"
    >
      <SidebarContent />
    </aside>
  );
};

export default Sidebar;