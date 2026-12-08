'use client';

import Image from 'next/image';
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
  ChevronDown,
  FileText,
  X,
  GraduationCap,
  Target,
  Award,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';

interface SidebarProps {
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

const supabase = createClient();

export const Sidebar = ({
  isMobile = false,
  isOpen = true,
  onClose,
}: SidebarProps) => {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [academyExpanded, setAcademyExpanded] = useState(false);

  // Real database counts
  const [savedJobsCount, setSavedJobsCount] = useState<number>(0);
  const [applicationsCount, setApplicationsCount] = useState<number>(0);
  const [supportOpenCount, setSupportOpenCount] = useState<number>(0);

  // Load collapsed state
  useEffect(() => {
    if (!isMobile) {
      const saved = localStorage.getItem('sidebar-collapsed');
      if (saved) {
        try {
          setCollapsed(JSON.parse(saved));
        } catch (e) {}
      }
    }
  }, [isMobile]);

  // Auto-expand academy if we are on an academy route
  useEffect(() => {
    if (pathname?.startsWith('/dashboard/academy')) {
      setAcademyExpanded(true);
    }
  }, [pathname]);

  // Lock body scroll on mobile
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

  // 🟢 FETCH REAL COUNTS FROM SUPABASE
  useEffect(() => {
    if (!user?.id) return;

    const fetchCounts = async () => {
      const [savedRes, appsRes, supportRes] = await Promise.all([
        supabase
          .from('saved_jobs')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id),
        supabase
          .from('applications')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id),
        supabase
          .from('contact_messages')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .is('deleted_at', null)
          .in('status', ['pending', 'in_progress']),
      ]);

      if (savedRes.count !== null) setSavedJobsCount(savedRes.count);
      if (appsRes.count !== null) setApplicationsCount(appsRes.count);
      if (supportRes.count !== null) setSupportOpenCount(supportRes.count);
    };

    fetchCounts();
  }, [user?.id]);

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
      active: pathname === '/dashboard',
    },
    {
      href: '/dashboard/profile',
      label: 'Profile',
      icon: <User className="h-4 w-4" />,
      active: pathname?.startsWith('/dashboard/profile'),
    },
    {
      href: '/dashboard/saved-jobs',
      label: 'Saved Jobs',
      icon: <Bookmark className="h-4 w-4" />,
      active: pathname === '/dashboard/saved-jobs',
      badge: savedJobsCount > 0 ? savedJobsCount.toString() : undefined,
    },
    {
      href: '/dashboard/applications',
      label: 'Applications',
      icon: <FileText className="h-4 w-4" />,
      active: pathname === '/dashboard/applications',
      badge: applicationsCount > 0 ? applicationsCount.toString() : undefined,
    },
    {
      href: '/dashboard/talent-pool',
      label: 'Talent Pool',
      icon: <Users className="h-4 w-4" />,
      active: pathname === '/dashboard/talent-pool',
    },
  ];

  const academySubItems = [
    {
      href: '/dashboard/academy',
      label: 'Overview',
      icon: <Target className="h-3.5 w-3.5" />,
      exact: true,
    },
    {
      href: '/dashboard/academy/assessments',
      label: 'Assessments',
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      href: '/dashboard/academy/results',
      label: 'Results',
      icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    {
      href: '/dashboard/academy/credentials',
      label: 'Credentials',
      icon: <Award className="h-3.5 w-3.5" />,
    },
  ];

  const secondaryNavItems = [
    {
      href: '/jobs',
      label: 'Browse Jobs',
      icon: <Briefcase className="h-4 w-4" />,
      active: pathname?.startsWith('/jobs'),
    },
    {
      href: '/one-time-gigs',
      label: 'One-time Gigs',
      icon: <Clock className="h-4 w-4" />,
      active: pathname?.startsWith('/one-time-gigs'),
    },
  ];

  const bottomNavItems = [
    {
      href: '/dashboard/settings',
      label: 'Settings',
      icon: <Settings className="h-4 w-4" />,
      active: pathname === '/dashboard/settings',
    },
    {
      href: '/dashboard/support',
      label: 'Help & Support',
      icon: <HelpCircle className="h-4 w-4" />,
      active:
        pathname === '/dashboard/support' ||
        pathname?.startsWith('/dashboard/support/'),
      badge: supportOpenCount > 0 ? supportOpenCount.toString() : undefined,
    },
  ];

  const showCollapsed = collapsed && !isHovering && !isMobile;
  const isAcademyActive = pathname?.startsWith('/dashboard/academy');

  const SidebarContent = () => (
    <div className="flex flex-col h-full relative select-none bg-background/80 backdrop-blur-2xl">
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

      {/* Sidebar Header */}
      <div
        className={cn(
          'flex items-center h-16 px-4 border-b border-white/10 dark:border-white/5 flex-shrink-0 transition-all duration-200 relative z-10',
          showCollapsed ? 'justify-center px-2' : 'justify-between',
        )}
      >
        {!showCollapsed ? (
          <>
            <Link
              href="/dashboard"
              onClick={isMobile ? onClose : undefined}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 group shrink-0 min-w-0"
              aria-label="AI Seeker — Dashboard"
            >
              <Image
                src="/logoseeker.png"
                alt="AI Seeker"
                width={120}
                height={40}
                priority
                sizes="(max-width: 640px) 90px, (max-width: 1024px) 100px, 120px"
                className="h-8 w-auto max-w-[90px] sm:max-w-[110px] object-contain transition-transform duration-200 group-hover:scale-105 will-change-transform"
              />
            </Link>

            {isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors shrink-0"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </Button>
            ) : (
              <button
                onClick={toggleCollapse}
                className="absolute right-0 translate-x-1/2 top-6 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-primary transition-all"
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        ) : (
          <Link
            href="/dashboard"
            className="flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 group"
            aria-label="AI Seeker — Dashboard"
          >
            <Image
              src="/logoseeker.png"
              alt="AI Seeker"
              width={40}
              height={40}
              priority
              sizes="40px"
              className="h-8 w-8 object-contain transition-transform duration-200 group-hover:scale-105 will-change-transform"
            />
          </Link>
        )}
      </div>

      {/* User Info */}
      <div
        className={cn(
          'p-3.5 border-b border-white/10 dark:border-white/5 bg-muted/20 backdrop-blur-md transition-all duration-200 mx-2 my-2 rounded-2xl',
          showCollapsed ? 'flex justify-center p-2' : 'flex items-center gap-3',
        )}
      >
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center text-primary-foreground font-bold text-xs shadow-md shadow-primary/20 border-2 border-background">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full ring-1 ring-emerald-500/30 animate-pulse" />
        </div>
        {!showCollapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-foreground truncate tracking-tight">
              {user?.user_metadata?.full_name ||
                user?.email?.split('@')[0] ||
                'User Profile'}
            </div>
            <div className="text-[10px] text-muted-foreground truncate font-medium">
              {user?.email || 'user@example.com'}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-6 scrollbar-thin scrollbar-thumb-muted">
        {/* Main Section */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest px-3 mb-2">
              Main Menu
            </div>
          )}
          <nav className="space-y-1.5">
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
                  showCollapsed && 'justify-center px-0 py-3',
                )}
              >
                {item.active && !showCollapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full shadow-sm shadow-primary" />
                )}
                <span
                  className={cn(
                    'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                    item.active
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105'
                      : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105',
                  )}
                >
                  {item.icon}
                </span>
                {!showCollapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <Badge className="text-[10px] px-2 py-0.5 h-5 border-none font-semibold transition-transform group-hover:scale-105 bg-primary/15 text-primary border border-primary/20">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Link>
            ))}

            {/* ACADEMY ACCORDION */}
            <div>
              <button
                onClick={() => setAcademyExpanded(!academyExpanded)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group relative',
                  isAcademyActive
                    ? 'bg-primary/12 text-primary font-semibold shadow-sm shadow-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
                  showCollapsed && 'justify-center px-0 py-3',
                )}
              >
                {isAcademyActive && !showCollapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full shadow-sm shadow-primary" />
                )}
                <span
                  className={cn(
                    'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                    isAcademyActive
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105'
                      : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105',
                  )}
                >
                  <GraduationCap className="h-4 w-4" />
                </span>
                {!showCollapsed && (
                  <>
                    <span className="flex-1 truncate text-left">My Academy</span>
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 text-muted-foreground transition-transform duration-200',
                        academyExpanded && 'rotate-180',
                      )}
                    />
                  </>
                )}
              </button>

              {/* Sub Items */}
              {!showCollapsed && academyExpanded && (
                <div className="ml-5 pl-3 mt-1 space-y-1 border-l border-border/50">
                  {academySubItems.map((sub) => {
                    const isSubActive = sub.exact
                      ? pathname === sub.href
                      : pathname === sub.href ||
                        pathname?.startsWith(`${sub.href}/`);

                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={isMobile ? onClose : undefined}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all',
                          isSubActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                        )}
                      >
                        {sub.icon}
                        <span className="truncate">{sub.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Explore Platform */}
        <div>
          {!showCollapsed && (
            <div className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest px-3 mb-2">
              Explore Platform
            </div>
          )}
          <nav className="space-y-1.5">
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
                  showCollapsed && 'justify-center px-0 py-3',
                )}
              >
                <span
                  className={cn(
                    'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                    item.active
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 scale-105'
                      : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted group-hover:scale-105',
                  )}
                >
                  {item.icon}
                </span>
                {!showCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Bottom Nav */}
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
              showCollapsed && 'justify-center px-0 py-3',
            )}
          >
            <span
              className={cn(
                'p-1.5 rounded-xl transition-all duration-200 flex-shrink-0',
                item.active
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/60 text-muted-foreground group-hover:text-foreground group-hover:bg-muted',
              )}
            >
              {item.icon}
            </span>
            {!showCollapsed && (
              <>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <Badge className="text-[10px] px-2 py-0.5 h-5 border-none font-semibold transition-transform group-hover:scale-105 bg-primary/15 text-primary border border-primary/20">
                    {item.badge}
                  </Badge>
                )}
              </>
            )}
          </Link>
        ))}

        <button
          onClick={signOut}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 text-muted-foreground hover:text-destructive hover:bg-destructive/10 group',
            showCollapsed && 'justify-center px-0 py-3',
          )}
        >
          <span className="p-1.5 rounded-xl bg-muted/60 text-muted-foreground group-hover:bg-destructive/20 group-hover:text-destructive transition-colors flex-shrink-0">
            <LogOut className="h-4 w-4" />
          </span>
          {!showCollapsed && <span className="truncate">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  // Mobile Drawer
  if (isMobile) {
    return (
      <>
        <div
          className={cn(
            'fixed inset-0 bg-background/80 backdrop-blur-md z-40 transition-opacity duration-300 lg:hidden',
            isOpen
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none',
          )}
          onClick={onClose}
        />
        <div
          className={cn(
            'fixed top-0 left-0 h-full w-[280px] bg-background border-r border-white/10 dark:border-white/5 z-50 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden',
            isOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <SidebarContent />
        </div>
      </>
    );
  }

  // Desktop
  return (
    <aside
      className={cn(
        'sticky top-0 h-screen bg-background border-r border-white/10 dark:border-white/5 transition-all duration-300 ease-in-out flex-shrink-0 z-20 shadow-xl shadow-black/5 hidden lg:flex',
        collapsed && !isHovering ? 'w-[76px]' : 'w-[260px]',
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <SidebarContent />
    </aside>
  );
};

export default Sidebar;
