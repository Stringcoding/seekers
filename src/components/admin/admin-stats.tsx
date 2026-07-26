'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Users,
    Briefcase,
    ShieldAlert,
    Activity,
    TrendingUp,
    TrendingDown,
    Minus,
    Server,
    Database,
    Lock,
    FileText,
    DollarSign,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    Clock
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface AdminStatItem {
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
    [key: string]: any;
}

export interface AdminStatsProps {
    stats?: AdminStatItem[];
    className?: string;
    columns?: 2 | 3 | 4;
    loading?: boolean;
    showChange?: boolean;
    showIcons?: boolean;
    animate?: boolean;
    onStatClick?: (stat: AdminStatItem) => void;
    [key: string]: any;
}

// Default admin statistics tailored for a robust platform dashboard
const DEFAULT_ADMIN_STATS: AdminStatItem[] = [
    {
        id: 'total-users',
        label: 'Total Platform Users',
        value: '24,850',
        change: 12.4,
        changeLabel: 'vs last month',
        icon: <Users className="h-5 w-5" />,
        href: '/admin/users',
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
        trend: 'up',
        description: 'Active candidates & recruiters',
    },
    {
        id: 'active-jobs',
        label: 'Active Job Listings',
        value: '1,420',
        change: 8.1,
        changeLabel: 'vs last week',
        icon: <Briefcase className="h-5 w-5" />,
        href: '/admin/jobs',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        trend: 'up',
        description: 'Verified open positions',
    },
    {
        id: 'system-status',
        label: 'System Health',
        value: '99.98%',
        change: 0.02,
        changeLabel: 'uptime SLA',
        icon: <Server className="h-5 w-5" />,
        href: '/admin/system',
        color: 'text-purple-500',
        bgColor: 'bg-purple-500/10',
        trend: 'stable',
        description: 'All services operational',
    },
    {
        id: 'pending-reports',
        label: 'Pending Moderation',
        value: 14,
        change: -3.2,
        changeLabel: 'resolved today',
        icon: <ShieldAlert className="h-5 w-5" />,
        href: '/admin/moderation',
        color: 'text-rose-500',
        bgColor: 'bg-rose-500/10',
        trend: 'down',
        description: 'Reports requiring review',
    },
];

// Color mapping fallback
const COLOR_MAP: Record<string, string> = {
    'text-blue-500': 'bg-blue-500/10',
    'text-emerald-500': 'bg-emerald-500/10',
    'text-purple-500': 'bg-purple-500/10',
    'text-rose-500': 'bg-rose-500/10',
    'text-amber-500': 'bg-amber-500/10',
    'text-indigo-500': 'bg-indigo-500/10',
};

export const AdminStats = ({
    stats = DEFAULT_ADMIN_STATS,
    className,
    columns = 4,
    loading = false,
    showChange = true,
    showIcons = true,
    animate = true,
    onStatClick,
    ...props
}: AdminStatsProps) => {
    const [mounted, setMounted] = useState(false);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Column class mappings
    const columnClasses = {
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    };

    // Loading skeleton state
    if (loading) {
        return (
            <div className={cn('grid gap-5', columnClasses[columns], className)}>
                {[...Array(columns)].map((_, i) => (
                    <div
                        key={i}
                        className="p-6 rounded-3xl bg-white/40 dark:bg-zinc-950/40 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl space-y-4"
                    >
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-28 rounded-lg bg-muted/60" />
                                <Skeleton className="h-8 w-24 rounded-xl bg-muted/80" />
                            </div>
                            <Skeleton className="h-12 w-12 rounded-2xl bg-rose-500/10" />
                        </div>
                        {showChange && <Skeleton className="h-3 w-32 rounded-lg bg-muted/50" />}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div
            className={cn('grid gap-5', columnClasses[columns], className)}
            {...props}
        >
            {stats.map((stat) => (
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
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {stat.label}
                            </p>
                            <p className="text-3xl font-black tracking-tight text-foreground">
                                {stat.value}
                            </p>

                            {stat.description && (
                                <p className="text-xs font-medium text-muted-foreground/80 pt-0.5">
                                    {stat.description}
                                </p>
                            )}

                            {showChange && stat.change !== undefined && (
                                <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                                    <span
                                        className={cn(
                                            'font-bold px-2 py-0.5 rounded-lg border inline-flex items-center gap-1',
                                            stat.change > 0
                                                ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
                                                : stat.change < 0
                                                    ? 'text-rose-500 bg-rose-500/10 border-rose-500/20'
                                                    : 'text-muted-foreground bg-muted/50 border-white/10'
                                        )}
                                    >
                                        {stat.change > 0 && <TrendingUp className="h-3 w-3 mr-0.5" />}
                                        {stat.change < 0 && <TrendingDown className="h-3 w-3 mr-0.5" />}
                                        {stat.change > 0 && '+'}
                                        {stat.change}%
                                    </span>
                                    {stat.changeLabel && (
                                        <span className="text-muted-foreground font-medium">
                                            {stat.changeLabel}
                                        </span>
                                    )}
                                </div>
                            )}

                            {stat.href && (
                                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500 group-hover:text-rose-600 pt-2 transition-colors">
                                    <span>Manage</span>
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                </div>
                            )}
                        </div>

                        {showIcons && (
                            <div
                                className={cn(
                                    'p-4 rounded-2xl transition-transform duration-300 shadow-md ml-3',
                                    stat.bgColor || COLOR_MAP[stat.color] || 'bg-rose-500/10',
                                    hoveredId === stat.id && 'scale-110 rotate-3'
                                )}
                            >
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

export default AdminStats;