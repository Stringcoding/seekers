'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Briefcase,
    Bookmark,
    Users,
    Bell,
    TrendingUp,
    TrendingDown,
    Minus,
    Clock,
    Calendar,
    DollarSign,
    MapPin,
    Building2,
    Star,
    Award,
    Shield,
    Crown,
    Medal,
    Trophy,
    Sparkles,
    Zap,
    Rocket,
    ArrowRight,
    Eye,
    Share2,
    Heart,
    MessageSquare,
    FileText,
    Mail,
    Phone,
    ExternalLink,
    Copy,
    Check,
    X,
    Menu,
    MoreVertical,
    Grid,
    LayoutGrid,
    List,
    Layers,
    Hash,
    Tag,
    Filter,
    Search,
    Loader2,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    Info,
    HelpCircle,
    ThumbsUp,
    Activity,
    BarChart,
    PieChart,
    LineChart,
    AreaChart,
    // ❌ REMOVED - These don't exist in lucide-react
    // Gauge,
    // Timer,
    Target,
    Flag,
    Compass,
    Lightbulb
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface StatItem {
    id: string;
    label: string;
    value: number | string;
    change?: number;
    changeLabel?: string;
    icon: React.ReactNode;
    href?: string;
    color?: string;
    bgColor?: string;
    trend?: 'up' | 'down' | 'stable';
    description?: string;
    secondaryValue?: string;
    secondaryLabel?: string;
    [key: string]: any;
}

export interface DashboardStatsProps {
    stats?: StatItem[];
    className?: string;
    variant?: 'default' | 'compact' | 'minimal' | 'grid';
    columns?: 2 | 3 | 4 | 5 | 6;
    loading?: boolean;
    showChange?: boolean;
    showIcons?: boolean;
    showTrends?: boolean;
    animate?: boolean;
    onStatClick?: (stat: StatItem) => void;
    children?: React.ReactNode;
    userId?: string;
    realTime?: boolean;
}

// =============================================
// CONSTANTS
// =============================================

const COLOR_MAP: Record<string, string> = {
    'text-primary': 'bg-primary/10',
    'text-emerald-500': 'bg-emerald-500/10',
    'text-amber-500': 'bg-amber-500/10',
    'text-blue-500': 'bg-blue-500/10',
    'text-purple-500': 'bg-purple-500/10',
    'text-rose-500': 'bg-rose-500/10',
    'text-cyan-500': 'bg-cyan-500/10',
    'text-indigo-500': 'bg-indigo-500/10',
    'text-pink-500': 'bg-pink-500/10',
    'text-orange-500': 'bg-orange-500/10',
    'text-teal-500': 'bg-teal-500/10',
};

// =============================================
// COMPONENT
// =============================================

export const DashboardStats = ({
    stats: initialStats,
    className,
    variant = 'default',
    columns = 4,
    loading: initialLoading = false,
    showChange = true,
    showIcons = true,
    showTrends = true,
    animate = true,
    onStatClick,
    children,
    userId,
    realTime = false,
}: DashboardStatsProps) => {
    const { user } = useAuth();
    const { addError, addSuccess } = useToast();
    const supabase = createClient();

    const [stats, setStats] = useState<StatItem[]>(initialStats || []);
    const [loading, setLoading] = useState(initialLoading || !initialStats);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // ✅ Helper function to safely get background color
    const getBgColor = (stat: StatItem) => {
        if (stat.bgColor) return stat.bgColor;
        if (stat.color && COLOR_MAP[stat.color]) return COLOR_MAP[stat.color];
        return 'bg-rose-500/10';
    };

    // Fetch real stats from Supabase
    useEffect(() => {
        const targetUserId = userId || user?.id;
        if (!targetUserId || initialStats) {
            setLoading(false);
            return;
        }

        const fetchStats = async () => {
            setLoading(true);

            try {
                // 1. Get saved jobs count
                const { count: savedJobsCount } = await supabase
                    .from('saved_jobs')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', targetUserId);

                // 2. Get applications count
                const { count: applicationsCount } = await supabase
                    .from('applications')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', targetUserId);

                // 3. Get pending applications count
                const { count: pendingCount } = await supabase
                    .from('applications')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', targetUserId)
                    .eq('status', 'pending');

                // 4. Get notifications count
                const { count: notificationsCount } = await supabase
                    .from('notifications')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', targetUserId)
                    .eq('is_read', false);

                // 5. Get profile views from user_activity
                const { count: profileViews } = await supabase
                    .from('user_activity')
                    .select('*', { count: 'exact', head: true })
                    .eq('entity_id', targetUserId)
                    .eq('entity_type', 'profile')
                    .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

                // Build stats
                const builtStats: StatItem[] = [
                    {
                        id: 'saved-jobs',
                        label: 'Saved Jobs',
                        value: savedJobsCount || 0,
                        icon: <Bookmark className="h-5 w-5" />,
                        href: '/dashboard/saved-jobs',
                        color: 'text-rose-500',
                        bgColor: 'bg-rose-500/10',
                        description: 'Jobs you have saved',
                        trend: 'stable',
                    },
                    {
                        id: 'applications',
                        label: 'Applications',
                        value: applicationsCount || 0,
                        icon: <Briefcase className="h-5 w-5" />,
                        href: '/dashboard/applications',
                        color: 'text-emerald-500',
                        bgColor: 'bg-emerald-500/10',
                        description: 'Jobs you have applied to',
                        secondaryValue: `${pendingCount || 0} pending`,
                        secondaryLabel: 'awaiting review',
                        trend: 'stable',
                    },
                    {
                        id: 'notifications',
                        label: 'Notifications',
                        value: notificationsCount || 0,
                        icon: <Bell className="h-5 w-5" />,
                        href: '/dashboard/settings',
                        color: 'text-amber-500',
                        bgColor: 'bg-amber-500/10',
                        description: 'Unread notifications',
                        trend: notificationsCount && notificationsCount > 0 ? 'up' : 'stable',
                    },
                    {
                        id: 'profile-views',
                        label: 'Profile Views',
                        value: profileViews || 0,
                        icon: <Eye className="h-5 w-5" />,
                        href: '/dashboard/profile',
                        color: 'text-blue-500',
                        bgColor: 'bg-blue-500/10',
                        description: 'Profile views this month',
                        trend: 'stable',
                    },
                ];

                setStats(builtStats);
                addSuccess('Dashboard stats updated successfully');

            } catch (error: any) {
                console.error('Error fetching dashboard stats:', error);
                addError('Failed to load dashboard stats');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [userId, user, initialStats, supabase, addError, addSuccess]);

    // Column classes
    const columnClasses = {
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
        5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
        6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
    };

    // Variant styles
    const variantStyles = {
        default: 'gap-5',
        compact: 'gap-4',
        minimal: 'gap-3',
        grid: 'gap-5',
    };

    // Loading state with glassmorphism skeletons
    if (loading) {
        return (
            <div className={cn(
                'grid',
                columnClasses[columns],
                variantStyles[variant],
                className
            )}>
                {[...Array(columns)].map((_, i) => (
                    <div key={i} className="p-6 rounded-3xl bg-white/40 dark:bg-zinc-950/40 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-lg space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24 rounded-lg bg-muted/60" />
                                <Skeleton className="h-8 w-20 rounded-xl bg-muted/80" />
                            </div>
                            <Skeleton className="h-12 w-12 rounded-2xl bg-rose-500/10" />
                        </div>
                        {showChange && <Skeleton className="h-3 w-28 rounded-lg bg-muted/50" />}
                    </div>
                ))}
            </div>
        );
    }

    // Use provided stats if no stats were fetched
    const displayStats = stats.length > 0 ? stats : initialStats || [];

    // Minimal variant
    if (variant === 'minimal') {
        return (
            <div className={cn(
                'grid',
                columnClasses[columns],
                variantStyles[variant],
                className
            )}>
                {displayStats.map((stat) => (
                    <div
                        key={stat.id}
                        className="flex items-center gap-4 p-4 rounded-3xl bg-white/60 dark:bg-zinc-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-lg hover:border-rose-500/30 transition-all duration-300 group cursor-pointer"
                        onClick={() => {
                            if (stat.href) {
                                window.location.href = stat.href;
                            }
                            onStatClick?.(stat);
                        }}
                    >
                        {showIcons && (
                            <div className={cn(
                                'p-3 rounded-2xl transition-transform duration-300 group-hover:scale-110 shadow-sm',
                                getBgColor(stat)
                            )}>
                                <span className={stat.color || 'text-rose-500'}>
                                    {stat.icon}
                                </span>
                            </div>
                        )}
                        <div>
                            <div className="text-2xl font-black tracking-tight text-foreground">{stat.value}</div>
                            <div className="text-xs font-semibold text-muted-foreground">{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Compact variant
    if (variant === 'compact') {
        return (
            <div className={cn(
                'grid',
                columnClasses[columns],
                variantStyles[variant],
                className
            )}>
                {displayStats.map((stat) => (
                    <div
                        key={stat.id}
                        className={cn(
                            'p-5 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 transition-all duration-300 group',
                            stat.href && 'cursor-pointer hover:border-rose-500/40 hover:shadow-2xl hover:scale-[1.02]',
                            animate && mounted && 'animate-in fade-in slide-in-from-bottom-2'
                        )}
                        onClick={() => {
                            if (stat.href) {
                                window.location.href = stat.href;
                            }
                            onStatClick?.(stat);
                        }}
                        onMouseEnter={() => setHoveredId(stat.id)}
                        onMouseLeave={() => setHoveredId(null)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                                <p className="text-2xl font-black tracking-tight text-foreground">{stat.value}</p>
                                {showChange && stat.change !== undefined && (
                                    <div className="flex items-center gap-1.5 text-xs pt-1">
                                        <span className={cn(
                                            'font-bold px-2 py-0.5 rounded-lg border',
                                            stat.change > 0 ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                                                stat.change < 0 ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' :
                                                    'text-muted-foreground bg-muted/50 border-white/10'
                                        )}>
                                            {stat.change > 0 && '+'}{stat.change}
                                        </span>
                                        {stat.changeLabel && (
                                            <span className="text-xs font-medium text-muted-foreground">{stat.changeLabel}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                            {showIcons && (
                                <div className={cn(
                                    'p-3.5 rounded-2xl transition-transform duration-300 shadow-md',
                                    getBgColor(stat),
                                    hoveredId === stat.id && 'scale-110 rotate-3'
                                )}>
                                    <span className={stat.color || 'text-rose-500'}>
                                        {stat.icon}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Grid variant
    if (variant === 'grid') {
        return (
            <div className={cn(
                'grid',
                columnClasses[columns],
                variantStyles[variant],
                className
            )}>
                {displayStats.map((stat) => (
                    <div
                        key={stat.id}
                        className={cn(
                            'p-6 text-center rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 transition-all duration-300 group',
                            stat.href && 'cursor-pointer hover:border-rose-500/40 hover:shadow-2xl hover:scale-[1.02]',
                            animate && mounted && 'animate-in fade-in slide-in-from-bottom-2'
                        )}
                        onClick={() => {
                            if (stat.href) {
                                window.location.href = stat.href;
                            }
                            onStatClick?.(stat);
                        }}
                        onMouseEnter={() => setHoveredId(stat.id)}
                        onMouseLeave={() => setHoveredId(null)}
                    >
                        {showIcons && (
                            <div className={cn(
                                'w-14 h-14 mx-auto rounded-2xl flex items-center justify-center transition-transform duration-300 shadow-md',
                                getBgColor(stat),
                                hoveredId === stat.id && 'scale-110 rotate-3'
                            )}>
                                <span className={cn('text-2xl', stat.color || 'text-rose-500')}>
                                    {stat.icon}
                                </span>
                            </div>
                        )}
                        <div className="mt-4">
                            <p className="text-3xl font-black tracking-tight text-foreground">{stat.value}</p>
                            <p className="text-sm font-semibold text-muted-foreground mt-0.5">{stat.label}</p>
                            {stat.description && (
                                <p className="text-xs font-medium text-muted-foreground/80 mt-1">{stat.description}</p>
                            )}
                            {showChange && stat.change !== undefined && (
                                <div className="flex items-center justify-center gap-1.5 mt-3 text-xs">
                                    <span className={cn(
                                        'font-bold px-2.5 py-0.5 rounded-lg border',
                                        stat.change > 0 ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                                            stat.change < 0 ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' :
                                                'text-muted-foreground bg-muted/50 border-white/10'
                                    )}>
                                        {stat.change > 0 && '+'}{stat.change}
                                    </span>
                                    {stat.changeLabel && (
                                        <span className="text-muted-foreground font-medium">{stat.changeLabel}</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Default variant with exquisite glassmorphism
    return (
        <div className={cn(
            'grid',
            columnClasses[columns],
            variantStyles[variant],
            className
        )}>
            {displayStats.map((stat) => (
                <div
                    key={stat.id}
                    className={cn(
                        'p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 transition-all duration-300 group',
                        stat.href && 'cursor-pointer hover:border-rose-500/40 hover:shadow-2xl hover:scale-[1.02]',
                        animate && mounted && 'animate-in fade-in slide-in-from-bottom-2'
                    )}
                    onClick={() => {
                        if (stat.href) {
                            window.location.href = stat.href;
                        }
                        onStatClick?.(stat);
                    }}
                    onMouseEnter={() => setHoveredId(stat.id)}
                    onMouseLeave={() => setHoveredId(null)}
                >
                    <div className="flex items-start justify-between">
                        <div className="space-y-1.5 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                            <p className="text-4xl font-black tracking-tight text-foreground">{stat.value}</p>

                            {stat.secondaryValue && (
                                <div className="flex items-center gap-2 pt-1">
                                    <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                                        {stat.secondaryValue}
                                    </span>
                                    {stat.secondaryLabel && (
                                        <span className="text-xs font-medium text-muted-foreground">
                                            {stat.secondaryLabel}
                                        </span>
                                    )}
                                </div>
                            )}

                            {showChange && stat.change !== undefined && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                                    <span className={cn(
                                        'font-bold px-2 py-0.5 rounded-lg border',
                                        stat.change > 0 ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                                            stat.change < 0 ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' :
                                                'text-muted-foreground bg-muted/50 border-white/10'
                                    )}>
                                        {stat.change > 0 && '+'}{stat.change}
                                    </span>
                                    {stat.changeLabel && (
                                        <span className="text-muted-foreground font-medium">{stat.changeLabel}</span>
                                    )}
                                    {showTrends && stat.trend && (
                                        <span className={cn(
                                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold border ml-auto',
                                            stat.trend === 'up' ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                                                stat.trend === 'down' ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' :
                                                    'text-muted-foreground bg-muted/50 border-white/10'
                                        )}>
                                            {stat.trend === 'up' && <TrendingUp className="h-3 w-3 mr-0.5" />}
                                            {stat.trend === 'down' && <TrendingDown className="h-3 w-3 mr-0.5" />}
                                            {stat.trend === 'stable' && <Minus className="h-3 w-3 mr-0.5" />}
                                            {stat.trend === 'up' ? 'Rising' : stat.trend === 'down' ? 'Falling' : 'Stable'}
                                        </span>
                                    )}
                                </div>
                            )}

                            {stat.href && (
                                <Link
                                    href={stat.href}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:underline pt-2 transition-colors"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    View Details
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                </Link>
                            )}
                        </div>

                        {showIcons && (
                            <div className={cn(
                                'p-4 rounded-2xl transition-transform duration-300 shadow-md ml-3',
                                getBgColor(stat),
                                hoveredId === stat.id && 'scale-110 rotate-3'
                            )}>
                                <span className={cn('text-xl', stat.color || 'text-rose-500')}>
                                    {stat.icon}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default DashboardStats;