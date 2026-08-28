'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  CreditCard,
  ScanFace,
  ShieldCog,
  GraduationCap,
  BookOpen,
  Target,
  Brain,
  Award,
  Users,
  BarChart3,
  Plus,
  FileText,
  Folder,
  Settings,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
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
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  Heart,
  Sparkles,
  Wand2,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Columns,
  FileSpreadsheet,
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
  Folder as FolderIcon,
  FolderOpen,
  FolderPlus,
  FilePlus,
  FileMinus,
  FileCheck,
  FileX,
  FileSearch,
  FileText as FileTextIcon,
  FileSpreadsheet as FileSpreadsheetIcon,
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
  XCircle as XCircleIcon,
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
  FileSpreadsheet as FileSpreadsheetIcon2,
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
  Folder as FolderIcon2,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  FilePlus as FilePlusIcon,
  FileMinus as FileMinusIcon,
  FileCheck as FileCheckIcon,
  FileX as FileXIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon2,
  FileSpreadsheet as FileSpreadsheetIcon3,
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
    href: '/admin/academy',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Courses',
    href: '/admin/academy/courses',
    icon: <BookOpen className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Courses',
        href: '/admin/academy/courses',
        icon: <BookOpen className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Course',
        href: '/admin/academy/courses/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Modules',
    href: '/admin/academy/modules',
    icon: <Folder className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Modules',
        href: '/admin/academy/modules',
        icon: <Folder className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Module',
        href: '/admin/academy/modules/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Lessons',
    href: '/admin/academy/lessons',
    icon: <FileText className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Lessons',
        href: '/admin/academy/lessons',
        icon: <FileText className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Lesson',
        href: '/admin/academy/lessons/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Questions',
    href: '/admin/academy/questions',
    icon: <Brain className="h-4 w-4" />,
    badge: 'Bank',
    badgeColor: 'primary',
    children: [
      {
        label: 'Question Bank',
        href: '/admin/academy/questions',
        icon: <Brain className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Question',
        href: '/admin/academy/questions/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Assessments',
    href: '/admin/academy/assessments',
    icon: <Target className="h-4 w-4" />,
    badge: 'Manage',
    badgeColor: 'primary',
    children: [
      {
        label: 'All Assessments',
        href: '/admin/academy/assessments',
        icon: <Target className="h-3.5 w-3.5" />,
      },
      {
        label: 'Create Assessment',
        href: '/admin/academy/assessments/new',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
    ],
  },
  {
    label: 'Enrollments',
    href: '/admin/academy/enrollments',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Certificates',
    href: '/admin/academy/certificates',
    icon: <Award className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/admin/academy/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Revenue',
    href: '/admin/academy/revenue',
    icon: <DollarSign className="h-4 w-4" />,
  },
  {
    label: 'See Attempts',
    href: '/admin/academy/attempts',
    icon: <ShieldCog className="h-4 w-4" />,
  },
  {
    label: 'Access Users',
    href: '/admin/academy/access',
    icon: <ScanFace className="h-4 w-4" />,
  },
  {
    label: 'Payment Methods',
    href: '/admin/academy/payment-methods',
    icon: <CreditCard className="h-4 w-4" />,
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
    if (href === '/admin/academy') {
      return pathname === href;
    }
    return pathname?.startsWith(href) || pathname === href;
  };

  const getBadgeVariant = (color: NavItem['badgeColor']) => {
    switch (color) {
      case 'primary': return 'bg-primary/15 text-primary border-primary/30';
      case 'success': return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
      case 'warning': return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
      case 'destructive': return 'bg-red-500/15 text-red-500 border-red-500/30';
      default: return 'bg-muted/50 text-muted-foreground border-border/30';
    }
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-background/95 backdrop-blur-xl border-r border-border/40 shadow-xl",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between bg-background/80">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-foreground">Academy</span>
              <span className="text-[10px] text-muted-foreground font-medium">Content Management</span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hidden lg:flex rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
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
            className="h-8 w-8 flex-shrink-0 lg:hidden rounded-xl hover:bg-destructive/10 hover:text-destructive"
            onClick={onMobileMenuClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4 bg-background/50">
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
                          : "text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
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
                                : "text-foreground/60 hover:bg-accent/50 hover:text-foreground"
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
                        : "text-foreground/70 hover:bg-accent/50 hover:text-foreground border border-transparent",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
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

      {/* Bottom - Academy Stats */}
      <div className="p-3 border-t border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="space-y-2">
          {!isCollapsed && (
            <div className="px-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                Academy Stats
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
              icon={<Users className="h-3 w-3" />} 
              label="Students" 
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
          <span className="text-xs font-medium text-foreground">{count}</span>
          <span className="text-[9px] text-muted-foreground">{label}</span>
        </>
      )}
    </div>
  );
}

// =============================================
// MAIN LAYOUT COMPONENT
// =============================================

export default function AdminAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { addError } = useToast();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({ courses: 0, students: 0 });

  // Refs for tracking
  const mobileMenuCloseRef = useRef(false);

  // Fetch stats for sidebar
  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient();
      try {
        const { count: courses } = await supabase
          .from('academy_courses')
          .select('*', { count: 'exact', head: true });

        const { count: students } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        setStats({
          courses: courses || 0,
          students: students || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  // Check admin access
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      addError('Please sign in to access the admin panel');
      router.push('/sign-in');
      return;
    }

    if (!isAdmin) {
      addError('Access denied. Admin privileges required.');
      router.push('/');
      return;
    }
  }, [user, authLoading, isAdmin, router, addError]);

  // Close mobile drawer on route change
  useEffect(() => {
    if (!mobileMenuCloseRef.current) {
      mobileMenuCloseRef.current = true;
      
      const timer = setTimeout(() => {
        setIsMobileMenuOpen(false);
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 p-8 rounded-3xl bg-card/40 backdrop-blur-2xl border border-border/40 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-pulse shadow-lg shadow-primary/20">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold tracking-wide text-foreground">Loading Academy...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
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
        <header className="sticky top-0 z-30 border-b border-border/40 bg-background/95 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5 text-foreground" />
              </Button>

              {/* Breadcrumbs - Fixed readability */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium">
                <Link href="/admin/academy" className="text-muted-foreground hover:text-primary transition-colors">
                  Academy
                </Link>
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-foreground font-semibold">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Stats - Fixed readability */}
              <div className="hidden md:flex items-center gap-3 text-xs">
                <Badge variant="outline" className="gap-1.5 text-foreground border-border/40 bg-background/60">
                  <BookOpen className="h-3 w-3 text-primary" />
                  {stats.courses} Courses
                </Badge>
                <Badge variant="outline" className="gap-1.5 text-foreground border-border/40 bg-background/60">
                  <Users className="h-3 w-3 text-primary" />
                  {stats.students} Students
                </Badge>
              </div>

              {/* Back to Main Admin */}
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="gap-1.5 rounded-xl text-xs text-foreground hover:text-primary hover:bg-primary/10">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Main</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}