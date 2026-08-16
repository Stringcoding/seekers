'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Target,
  Award,
  BarChart3,
  Settings,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Crown,
  Star,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,

  Printer,
  Send,
  Archive,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GripVertical,
  GripHorizontal,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List as ListIcon,
  ListOrdered,
  Quote,
  Code as CodeIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet,
  Image as ImageIcon2,
  Video as VideoIcon,
  Music as MusicIcon,
  FileArchive,
  FileKey,
  FileLock,
  Undo2 as UndoIcon,
  Redo2 as RedoIcon,
  GripVertical as GripVerticalIcon,
  GripHorizontal as GripHorizontalIcon,
  HelpCircle,
  XCircle,
  Circle,
  FilterX,
  DollarSign as DollarSignIcon,
  Shield,
  Zap,
  Flame,
  Rocket,
  Sparkles as SparklesIcon,
  Wand2 as Wand2Icon,
  Crown as CrownIcon,
  Trophy as TrophyIcon,
  Medal as MedalIcon,
  Gem as GemIcon,
  Diamond as DiamondIcon,
  ArrowUpRight as ArrowUpRightIcon,
  ArrowDownRight as ArrowDownRightIcon,
  Activity as ActivityIcon,
  Timer as TimerIcon,
  MessageCircle as MessageCircleIcon,
  Heart as HeartIcon,
  Plus as PlusIcon,
  Minus,
  ChevronDown as ChevronDownIcon,
  ChevronUp,
  LayoutGrid,
  Sparkle,
  Wand2 as Wand2Icon2,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Tag as TagIcon,
  SortAsc as SortAscIcon,
  SortDesc as SortDescIcon,
  Columns as ColumnsIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
  Printer as PrinterIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  Undo2 as Undo2Icon,
  Redo2 as Redo2Icon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Maximize2 as Maximize2Icon,
  Minimize2 as Minimize2Icon,
  GripVertical as GripVerticalIcon2,
  GripHorizontal as GripHorizontalIcon2,
  AlignLeft as AlignLeftIcon,
  AlignCenter as AlignCenterIcon,
  AlignRight as AlignRightIcon,
  AlignJustify as AlignJustifyIcon,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough as StrikethroughIcon,
  List as ListIcon2,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon2,
  Link as LinkIcon2,
  Image as ImageIcon3,
  Video as VideoIcon2,
  Music as MusicIcon2,
  File as FileIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon2,
  Image as ImageIcon4,
  Video as VideoIcon3,
  Music as MusicIcon3,
  FileArchive as FileArchiveIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// SUPABASE CLIENT - Stable reference outside component
// =============================================

const supabase = createClient();

// =============================================
// NAVIGATION CONFIGURATION
// =============================================

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
  children?: NavItem[];
}

const ACADEMY_NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard/academy',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'My Courses',
    href: '/dashboard/academy/courses',
    icon: <BookOpen className="h-4 w-4" />,
    badge: 'Active',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Courses',
        href: '/dashboard/academy/courses',
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        label: 'In Progress',
        href: '/dashboard/academy/courses?status=active',
        icon: <Clock className="h-3.5 w-3.5" />,
      },
      {
        label: 'Completed',
        href: '/dashboard/academy/courses?status=completed',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'My Assessments',
    href: '/dashboard/academy/assessments',
    icon: <Target className="h-4 w-4" />,
    children: [
      {
        label: 'All Assessments',
        href: '/dashboard/academy/assessments',
        icon: <Target className="h-3.5 w-3.5" />,
      },
      {
        label: 'In Progress',
        href: '/dashboard/academy/assessments?status=in_progress',
        icon: <Clock className="h-3.5 w-3.5" />,
      },
      {
        label: 'Completed',
        href: '/dashboard/academy/assessments?status=graded',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'My Results',
    href: '/dashboard/academy/results',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'My Credentials',
    href: '/dashboard/academy/credentials',
    icon: <Award className="h-4 w-4" />,
    badge: 'Certified',
    badgeColor: 'success',
  },
  {
    label: 'Progress',
    href: '/dashboard/academy/progress',
    icon: <TrendingUp className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    href: '/dashboard/academy/settings',
    icon: <Settings className="h-4 w-4" />,
  },
];

// =============================================
// SUB-COMPONENTS
// =============================================

interface AcademySidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  pathname: string;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

function AcademySidebar({
  isCollapsed,
  onToggle,
  pathname,
  isMobileMenuOpen,
  onMobileMenuClose,
}: AcademySidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Auto-expand active parent items
  useEffect(() => {
    ACADEMY_NAV_ITEMS.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some(child => 
          pathname?.startsWith(child.href) || pathname === child.href
        );
        if (hasActiveChild) {
          setExpandedItems(prev => new Set(prev).add(item.label));
        }
      }
    });
  }, [pathname]);

  const toggleExpand = (label: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === '/dashboard/academy') {
      return pathname === href;
    }
    return pathname?.startsWith(href) || pathname === href;
  };

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary': return 'bg-primary/10 text-primary border-primary/20';
      case 'success': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'warning': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'destructive': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-muted text-muted-foreground border-border/20';
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-card/60 backdrop-blur-2xl border-r border-border/40 transition-all duration-300 shadow-2xl lg:shadow-none",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="shrink-0 h-9 w-9 rounded-xl bg-linear-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight">My Academy</span>
              <span className="text-[10px] text-muted-foreground font-medium">Learning Dashboard</span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 hidden lg:flex rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
          onClick={onToggle}
        >
          <ChevronDown className={cn(
            "h-4 w-4 transition-transform duration-300",
            isCollapsed ? "rotate-90" : "rotate-0"
          )} />
        </Button>
        {isMobileMenuOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 lg:hidden rounded-xl hover:bg-destructive/10 hover:text-destructive"
            onClick={onMobileMenuClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1.5">
          {ACADEMY_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedItems.has(item.label);

            return (
              <div key={item.href}>
                {hasChildren ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                        active
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:bg-card hover:text-foreground border border-transparent",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <Badge className={cn(
                              "text-[10px] px-1.5 py-0 border font-semibold",
                              getBadgeVariant(item.badgeColor)
                            )}>
                              {item.badge}
                            </Badge>
                          )}
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200 text-muted-foreground group-hover:text-foreground",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isExpanded && hasChildren && item.children && (
                      <div className="ml-4 pl-3 mt-1.5 space-y-1 border-l border-border/40">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={onMobileMenuClose}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all font-medium",
                              isActive(child.href)
                                ? "bg-primary/10 text-primary font-semibold border border-primary/20 shadow-sm"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
                            )}
                          >
                            {child.icon}
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    onClick={onMobileMenuClose}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all group font-medium",
                      active
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
                        : "text-muted-foreground hover:bg-card hover:text-foreground border border-transparent",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <Badge className={cn(
                            "text-[10px] px-1.5 py-0 border font-semibold",
                            active
                              ? "bg-white/20 text-white border-white/20"
                              : getBadgeVariant(item.badgeColor)
                          )}>
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Bottom - Quick Stats */}
      <div className="p-3 border-t border-border/40 bg-card/40 backdrop-blur-xl">
        <div className="space-y-2">
          {!isCollapsed && (
            <div className="px-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                My Stats
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <StatBadge 
              icon={<BookOpen className="h-3 w-3" />} 
              label="Courses" 
              count={0}
              isCollapsed={isCollapsed}
            />
            <StatBadge 
              icon={<Award className="h-3 w-3" />} 
              label="Certificates" 
              count={0}
              isCollapsed={isCollapsed}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

function StatBadge({ icon, label, count, isCollapsed }: any) {
  return (
    <div className={cn(
      "flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-background/50 border border-border/30",
      isCollapsed && "justify-center px-1.5"
    )}>
      {icon}
      {!isCollapsed && (
        <>
          <span className="text-xs font-medium">{count}</span>
          <span className="text-[9px] text-muted-foreground">{label}</span>
        </>
      )}
    </div>
  );
}

// =============================================
// MAIN LAYOUT COMPONENT
// =============================================

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const { addError } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({ courses: 0, certificates: 0 });
  
  // Ref to track if stats have been fetched
  const statsFetched = useRef(false);
  // Ref to track previous pathname for detecting route changes
  const prevPathnameRef = useRef<string | null>(null);

  // Fetch stats for sidebar
  useEffect(() => {
    if (!user || statsFetched.current) return;

    let cancelled = false;

    const fetchStats = async () => {
      try {
        // Get enrolled courses count
        const { count: courses } = await supabase
          .from('academy_course_enrollments')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // Get certificates count
        const { count: certificates } = await supabase
          .from('academy_credentials')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (!cancelled) {
          setStats({
            courses: courses || 0,
            certificates: certificates || 0,
          });
          statsFetched.current = true;
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching stats:', error);
        }
      }
    };
    void fetchStats();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Check auth
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      addError('Please sign in to access your dashboard');
      router.push('/sign-in');
      return;
    }
  }, [user, authLoading, router, addError]);

  // Close mobile menu on route change - using a clean approach with useEffect
  useEffect(() => {
    // Only close if the menu is open and the pathname changed
    if (isMobileMenuOpen && prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      setIsMobileMenuOpen(false);
    }
    // Update the previous pathname ref
    prevPathnameRef.current = pathname;
  }, [pathname, isMobileMenuOpen]);

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 p-8 rounded-3xl bg-card/40 backdrop-blur-2xl border border-border/40 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-pulse shadow-lg shadow-primary/20">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold tracking-wide">Loading Academy...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Generate breadcrumbs
  const pathSegments = pathname?.split('/').filter(Boolean) || [];
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { href, label };
  });

  return (
    <div className="flex min-h-screen bg-background relative overflow-x-hidden">
      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out lg:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <AcademySidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Link href="/dashboard/academy" className="hover:text-primary transition-colors">
                  Academy
                </Link>
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-foreground font-semibold">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="hover:text-primary transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-3 text-xs">
                <Badge variant="outline" className="gap-1.5">
                  <BookOpen className="h-3 w-3" />
                  {stats.courses} Courses
                </Badge>
                <Badge variant="outline" className="gap-1.5">
                  <Award className="h-3 w-3" />
                  {stats.certificates} Certificates
                </Badge>
              </div>

              {/* Back to Dashboard */}
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5 rounded-xl text-xs">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Main</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-background/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
            <ErrorBoundary
              variant="hero"
              showReport={true}
              onError={(error) => {
                console.error('Dashboard Academy error:', error);
              }}
              onReset={() => {
                window.location.reload();
              }}
            >
              {children}
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}