'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronRight,
  Home,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Building2,
  BookOpen,
  GraduationCap,
  Users,
  Settings,
  User,
  Bell,
  Sparkles,
  Zap,
  ArrowLeft,
  Menu,
  X,
  MoreHorizontal,
  Dot,
  Grid,
  LayoutGrid,
  List,
  Layers,
  Hash,
  Tag,
  Globe,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  Star,
  Award,
  Shield,
  Crown,
  Medal,
  Trophy,
  Rocket,
  TrendingUp,
  Heart,
  MessageSquare,
  FileText,
  Mail,
  Phone,
  Link as LinkIcon,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Bookmark
} from 'lucide-react';
// ✅ FIXED: Import Key from react-icons
import { IoKey } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types
export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: any;
  isCurrent?: boolean;
}

export interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  className?: string;
  separator?: any;
  showHome?: boolean;
  showIcons?: boolean;
  showCurrent?: boolean;
  collapseAfter?: number;
  variant?: 'default' | 'compact' | 'minimal' | 'hero';
  loading?: boolean;
  onItemClick?: (item: BreadcrumbItem, index: number) => void;
}

// Route to label mapping with any/flexible icon types
const ROUTE_LABELS: Record<string, { label: string; icon: any }> = {
  '': { label: 'Home', icon: <Home className="h-4 w-4 text-rose-500" /> },
  'dashboard': { label: 'Dashboard', icon: <LayoutGrid className="h-4 w-4 text-rose-500" /> },
  'profile': { label: 'Profile', icon: <User className="h-4 w-4 text-rose-500" /> },
  'jobs': { label: 'Jobs', icon: <Briefcase className="h-4 w-4 text-rose-500" /> },
  'companies': { label: 'Companies', icon: <Building2 className="h-4 w-4 text-rose-500" /> },
  'academy': { label: 'Academy', icon: <GraduationCap className="h-4 w-4 text-rose-500" /> },
  'blog': { label: 'Blog', icon: <BookOpen className="h-4 w-4 text-rose-500" /> },
  'guides': { label: 'Guides', icon: <BookOpen className="h-4 w-4 text-rose-500" /> },
  'about': { label: 'About', icon: <Users className="h-4 w-4 text-rose-500" /> },
  'contact': { label: 'Contact', icon: <Mail className="h-4 w-4 text-rose-500" /> },
  'settings': { label: 'Settings', icon: <Settings className="h-4 w-4 text-rose-500" /> },
  'saved-jobs': { label: 'Saved Jobs', icon: <Bookmark className="h-4 w-4 text-rose-500" /> },
  'applications': { label: 'Applications', icon: <FileText className="h-4 w-4 text-rose-500" /> },
  'talent-pool': { label: 'Talent Pool', icon: <Users className="h-4 w-4 text-rose-500" /> },
  'one-time-gigs': { label: 'One-Time Gigs', icon: <Clock className="h-4 w-4 text-rose-500" /> },
  'full-time-roles': { label: 'Full-Time Roles', icon: <Briefcase className="h-4 w-4 text-rose-500" /> },
  'admin': { label: 'Admin', icon: <Shield className="h-4 w-4 text-rose-500" /> },
  'analytics': { label: 'Analytics', icon: <TrendingUp className="h-4 w-4 text-rose-500" /> },
  'categories': { label: 'Categories', icon: <Layers className="h-4 w-4 text-rose-500" /> },
  'users': { label: 'Users', icon: <Users className="h-4 w-4 text-rose-500" /> },
  'referrals': { label: 'Referrals', icon: <LinkIcon className="h-4 w-4 text-rose-500" /> },
  'sign-in': { label: 'Sign In', icon: <User className="h-4 w-4 text-rose-500" /> },
  'sign-up': { label: 'Sign Up', icon: <User className="h-4 w-4 text-rose-500" /> },
  'forgot-password': { label: 'Forgot Password', icon: <Mail className="h-4 w-4 text-rose-500" /> },
  // ✅ FIXED: Use IoKey from react-icons
  'reset-password': { label: 'Reset Password', icon: <IoKey className="h-4 w-4 text-rose-500" /> },
  'verify-email': { label: 'Verify Email', icon: <Mail className="h-4 w-4 text-rose-500" /> },
};

// Generate breadcrumb items from pathname
const generateBreadcrumbItems = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [];

  items.push({
    label: 'Home',
    href: '/',
    icon: <Home className="h-4 w-4 text-rose-500" />,
  });

  let currentPath = '';
  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;
    const routeInfo = ROUTE_LABELS[segment];

    let label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    let icon = undefined;

    if (routeInfo) {
      label = routeInfo.label;
      icon = routeInfo.icon;
    }

    if (segment.startsWith('[') && segment.endsWith(']')) {
      label = segment.replace(/[\[\]]/g, '');
      if (index > 0) {
        const parentSegment = segments[index - 1];
        const parentInfo = ROUTE_LABELS[parentSegment];
        if (parentInfo) {
          label = parentInfo.label;
        }
      }
    }

    items.push({
      label,
      href: isLast ? undefined : currentPath,
      icon,
      isCurrent: isLast,
    });
  });

  return items;
};

export const Breadcrumb = ({
  items: propItems,
  className,
  separator = <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />,
  showHome = true,
  showIcons = true,
  showCurrent = true,
  collapseAfter = 4,
  variant = 'default',
  loading = false,
  onItemClick,
}: BreadcrumbProps) => {
  const pathname = usePathname();
  const [items, setItems] = useState<BreadcrumbItem[]>(propItems || []);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!propItems && pathname) {
      const generatedItems = generateBreadcrumbItems(pathname);
      setItems(generatedItems);
    }
  }, [pathname, propItems]);

  useEffect(() => {
    if (items.length > collapseAfter) {
      setIsCollapsed(true);
    } else {
      setIsCollapsed(false);
    }
  }, [items.length, collapseAfter]);

  const handleItemClick = (item: BreadcrumbItem, index: number) => {
    onItemClick?.(item, index);
  };

  const getDisplayItems = () => {
    if (!isCollapsed || showAll) {
      return items;
    }

    const firstItem = items[0];
    const lastItem = items[items.length - 1];

    return [
      firstItem,
      { label: '...', href: '#', isCurrent: false, icon: <MoreHorizontal className="h-4 w-4 text-muted-foreground" /> },
      lastItem,
    ];
  };

  const displayItems = getDisplayItems();

  // Loading state with glassmorphism placeholders
  if (loading) {
    return (
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/10 shadow-sm', className)}>
        <Skeleton className="h-4 w-16 rounded-lg" />
        <Skeleton className="h-3.5 w-3.5 rounded-full" />
        <Skeleton className="h-4 w-24 rounded-lg" />
        <Skeleton className="h-3.5 w-3.5 rounded-full" />
        <Skeleton className="h-4 w-20 rounded-lg" />
      </div>
    );
  }

  // Minimal variant glassmorphic pill
  if (variant === 'minimal') {
    const lastItem = items[items.length - 1];
    return (
      <div className={cn(
        'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl',
        'bg-white/60 dark:bg-zinc-900/65 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-sm',
        className
      )}>
        {lastItem?.icon && showIcons && (
          <span className="p-1 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">{lastItem.icon}</span>
        )}
        <span className="font-semibold text-xs tracking-wide text-foreground">{lastItem?.label}</span>
      </div>
    );
  }

  // Hero variant glassmorphic banner
  if (variant === 'hero') {
    return (
      <nav aria-label="Breadcrumb" className={cn(
        'flex items-center gap-2.5 px-5 py-3 rounded-3xl',
        'bg-gradient-to-r from-rose-500/10 via-background/60 to-background/40 backdrop-blur-2xl',
        'border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5',
        className
      )}>
        {showHome && items.length > 0 && (
          <>
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-rose-500 transition-colors px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10"
            >
              <Home className="h-4 w-4 text-rose-500" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <span className="text-muted-foreground/50">{separator}</span>
          </>
        )}
        {items.slice(1).map((item, index) => {
          const actualIndex = index + 1;
          const isLast = actualIndex === items.length - 1;

          return (
            <div key={`${item.label}-${actualIndex}`} className="flex items-center gap-2.5">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-rose-500 transition-colors px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10"
                  onClick={() => handleItemClick(item, actualIndex)}
                >
                  {showIcons && item.icon && (
                    <span className="p-1 rounded-xl bg-background/80 shadow-sm border border-white/10">{item.icon}</span>
                  )}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm text-foreground">
                  {showIcons && item.icon && (
                    <span className="p-1 rounded-xl bg-background/80 shadow-sm">{item.icon}</span>
                  )}
                  <span className="text-xs font-bold tracking-wide">{item.label}</span>
                </div>
              )}
              {!isLast && (
                <span className="text-muted-foreground/50">{separator}</span>
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  // Compact variant glassmorphism
  if (variant === 'compact') {
    return (
      <nav aria-label="Breadcrumb" className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl',
        'bg-white/50 dark:bg-zinc-950/50 backdrop-blur-xl border border-white/15 dark:border-white/10 shadow-sm',
        className
      )}>
        {showHome && (
          <Link
            href="/"
            className="p-1.5 rounded-xl text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            <Home className="h-3.5 w-3.5 text-rose-500" />
          </Link>
        )}
        {items.slice(1).map((item, index) => {
          const actualIndex = index + 1;
          const isLast = actualIndex === items.length - 1;

          return (
            <div key={`${item.label}-${actualIndex}`} className="flex items-center gap-1.5">
              <span className="text-muted-foreground/50">{separator}</span>
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-xs font-medium text-muted-foreground hover:text-rose-500 transition-colors px-2 py-1 rounded-lg hover:bg-rose-500/10"
                  onClick={() => handleItemClick(item, actualIndex)}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-xs font-bold text-foreground px-2 py-1 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                  {item.label}
                </span>
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  // Default variant with advanced glassmorphism design
  return (
    <nav className={cn(
      'inline-flex items-center gap-2 px-4 py-2.5 rounded-3xl',
      'bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-lg shadow-rose-500/5',
      className
    )} aria-label="Breadcrumb">
      {showHome && items.length > 0 && (
        <>
          <Link
            href="/"
            className="flex items-center gap-1.5 p-2 rounded-2xl text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20 shadow-sm"
            onClick={() => handleItemClick(items[0], 0)}
          >
            <Home className="h-4 w-4 text-rose-500" />
            <span className="sr-only">Home</span>
          </Link>
          <span className="text-muted-foreground/50">{separator}</span>
        </>
      )}
      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        const isCollapsedItem = item.label === '...';

        if (isCollapsedItem) {
          return (
            <div key={`collapsed-${index}`} className="flex items-center gap-2">
              <span className="text-muted-foreground/50">{separator}</span>
              <button
                onClick={() => setShowAll(!showAll)}
                className="p-2 rounded-xl text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-white/10 bg-background/50 backdrop-blur-sm"
                aria-label={showAll ? 'Show less' : 'Show more'}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {!showAll && (
                <span className="text-muted-foreground/50">{separator}</span>
              )}
            </div>
          );
        }

        return (
          <div key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && (
              <span className="text-muted-foreground/50">{separator}</span>
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-2xl text-xs font-medium text-muted-foreground',
                  'hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20 bg-background/30 backdrop-blur-sm',
                  showIcons && item.icon && 'gap-2'
                )}
                onClick={() => handleItemClick(item, index)}
              >
                {showIcons && item.icon && (
                  <span className="p-1 rounded-xl bg-background/80 shadow-sm border border-white/10 text-rose-500">
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
              </Link>
            ) : (
              <div className={cn(
                'flex items-center gap-2 px-3.5 py-1.5 rounded-2xl',
                'bg-gradient-to-r from-rose-500/15 via-rose-500/10 to-transparent',
                'border border-rose-500/30 shadow-md shadow-rose-500/5 text-foreground'
              )}>
                {showIcons && item.icon && (
                  <span className="p-1 rounded-xl bg-background/90 shadow-sm border border-rose-500/20 text-rose-500">
                    {item.icon}
                  </span>
                )}
                <span className="text-xs font-bold tracking-tight text-foreground">
                  {item.label}
                </span>
                {showCurrent && isLast && (
                  <Badge variant="secondary" className="ml-1 rounded-lg bg-rose-500 text-white text-[10px] px-2 py-0.5 shadow-sm font-semibold tracking-wider uppercase">
                    Active
                  </Badge>
                )}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;