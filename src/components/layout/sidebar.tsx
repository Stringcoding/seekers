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
  X,
  ShieldCheck,
  Zap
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
    <div className="flex flex-col h-full relative select-none bg-background/80 backdrop-blur-2xl">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

      {/* Sidebar Header / Branding */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b border-white/10 dark:border-white/5 flex-shrink-0 transition-all duration-200 relative z-10',
        showCollapsed ? 'justify-center' : 'justify-between'
      )}>
        {!showCollapsed ? (
          <>
            <Link
              href="/dashboard"
              onClick={isMobile ? onClose : undefined}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary via-primary/90 to-blue-600 flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-105 transition-transform">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold font-heading tracking-tight text-foreground leading-none">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider mt-1">
                  Workspace
                </span>
              </div>
            </Link>

            {isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </Button>
            ) : (
              <button
                onClick={toggleCollapse}
                className="p-1.5 hover:bg-muted/80 text-muted-foreground hover:text-foreground rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title="Collapse Sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </>
        ) : (
          <button
            onClick={toggleCollapse}
            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/25 hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Expand sidebar"
            title="Expand Sidebar"
          >
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </button>
        )}
      </div>

      {/* User Info Bar */}
      <div className={cn(
        'p-3.5 border-b border-white/10 dark:border-white/5 bg-muted/20 backdrop-blur-md transition-all duration-200 mx-2 my-2 rounded-2xl',
        showCollapsed ? 'flex justify-center p-2' : 'flex items-center gap-3'
      )}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center text-primary-foreground font-bold text-xs shadow-md shadow-primary/20 border-2 border-background">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full ring-1 ring-emerald-500/30 animate-pulse"
            title="Online"
          />
        </div>
        {!showCollapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-foreground truncate tracking-tight">
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User Profile'}
            </div>
            <div className="text-[10px] text-muted-foreground truncate font-medium">
              {user?.email || 'user@example.com'}
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Menu */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-6 scrollbar-thin scrollbar-thumb-muted">

        {/* Main Section */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest px-3 mb-2">
              Main Menu
            </div>
          )}
          <nav className="space-y-1.5" role="navigation" aria-label="Main navigation">
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onClose : undefined}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group relative',
                  item.active
                    ? 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
                  showCollapsed && 'justify-center px-0 py-3'
                )}
                title={showCollapsed ? item.label : undefined}
              >
                {/* Active Indicator Bar */}
                {item.active && !showCollapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full shadow-sm shadow-primary" />
                )}

                <span className={cn(
                  'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                  item.active 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105' 
                    : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105'
                )}>
                  {item.icon}
                </span>

                {!showCollapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <Badge
                        className={cn(
                          'text-[10px] px-2 py-0.5 h-5 border-none font-semibold transition-transform group-hover:scale-105',
                          item.badgeVariant === 'amber'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                            : 'bg-primary/15 text-primary border border-primary/20'
                        )}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}

                {showCollapsed && item.badge && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background animate-pulse" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Quick Access Section */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest px-3 mb-2">
              Explore Platform
            </div>
          )}
          <nav className="space-y-1.5" role="navigation" aria-label="Explore platform navigation">
            {secondaryNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onClose : undefined}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group relative',
                  item.active
                    ? 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
                  showCollapsed && 'justify-center px-0 py-3'
                )}
                title={showCollapsed ? item.label : undefined}
              >
                <span className={cn(
                  'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                  item.active 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105' 
                    : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105'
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
          <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/15 via-primary/5 to-transparent border border-primary/20 space-y-2.5 shadow-lg shadow-primary/5 relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/10 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-2.5 relative z-10">
              <div className="p-2 rounded-xl bg-primary/20 text-primary shadow-inner">
                <Zap className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold text-foreground">Pro Talent Access</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed relative z-10 font-medium">
              Boost profile visibility and skip queue placement for top AI labs.
            </p>
            <Button size="sm" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-8 rounded-xl font-semibold shadow-md shadow-primary/25 hover:shadow-primary/40 transition-all relative z-10">
              Upgrade Account
            </Button>
          </div>
        )}

      </div>

      {/* Bottom Sticky Links */}
      <div className="p-3 border-t border-white/10 dark:border-white/5 bg-background/90 backdrop-blur-xl space-y-1.5 flex-shrink-0 relative z-10">
        {bottomNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={isMobile ? onClose : undefined}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group',
              item.active
                ? 'bg-primary/12 text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
              showCollapsed && 'justify-center px-0 py-3'
            )}
            title={showCollapsed ? item.label : undefined}
          >
            <span className={cn(
              'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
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
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 text-muted-foreground hover:text-destructive hover:bg-destructive/10 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/50',
            showCollapsed && 'justify-center px-0 py-3'
          )}
          title={showCollapsed ? 'Sign Out' : undefined}
        >
          <span className="p-1.5 rounded-xl bg-muted/60 text-muted-foreground group-hover:bg-destructive/20 group-hover:text-destructive transition-colors flex-shrink-0">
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
        {/* Backdrop overlay with smooth blur */}
        <div
          className={cn(
            'fixed inset-0 bg-background/80 backdrop-blur-md z-40 transition-opacity duration-300 lg:hidden',
            isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          )}
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Sliding Panel */}
        <div
          className={cn(
            'fixed top-0 left-0 h-full w-[280px] bg-background border-r border-white/10 dark:border-white/5 z-50 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden',
            isOpen ? 'translate-x-0' : '-translate-x-full'
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation drawer"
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
        'sticky top-0 h-screen bg-background border-r border-white/10 dark:border-white/5 transition-all duration-300 ease-in-out flex-shrink-0 z-20 shadow-xl shadow-black/5',
        collapsed && !isHovering ? 'w-[76px]' : 'w-[260px]'
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      role="complementary"
      aria-label="Sidebar navigation"
    >
      <SidebarContent />
    </aside>
  );
};

export default Sidebar;