'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    Briefcase,
    Building2,
    MapPin,
    Calendar,
    DollarSign,
    Search,
    Filter,
    Trash2,
    ExternalLink,
    MoreVertical,
    CheckCircle2,
    Clock,
    AlertCircle,
    Sparkles,
    Loader2,
    ArrowRight,
    Eye,
    FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface ApplicationItem {
    id: string;
    title: string;
    company: string;
    location: string;
    salary?: string;
    appliedDate: string;
    status: 'Applied' | 'Reviewing' | 'Interview' | 'Offer' | 'Rejected';
    jobType?: string;
    logo?: string;
    notes?: string;
    [key: string]: any;
}

export interface ApplicationListProps {
    applications?: ApplicationItem[];
    loading?: boolean;
    onView?: (app: ApplicationItem) => void;
    onDelete?: (id: string) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
    className?: string;
    [key: string]: any;
}

// Default mock applications
const DEFAULT_APPLICATIONS: ApplicationItem[] = [
    {
        id: 'app-1',
        title: 'Senior Frontend Engineer',
        company: 'Stripe',
        location: 'Remote, US',
        salary: '$160k - $210k',
        appliedDate: '2 days ago',
        status: 'Interview',
        jobType: 'Full-time',
    },
    {
        id: 'app-2',
        title: 'React / Next.js Developer',
        company: 'Vercel',
        location: 'Remote',
        salary: '$140k - $180k',
        appliedDate: '1 week ago',
        status: 'Reviewing',
        jobType: 'Full-time',
    },
    {
        id: 'app-3',
        title: 'Full Stack Engineer',
        company: 'Linear',
        location: 'San Francisco, CA',
        salary: '$150k - $190k',
        appliedDate: '2 weeks ago',
        status: 'Offer',
        jobType: 'Full-time',
    },
    {
        id: 'app-4',
        title: 'UI Software Engineer',
        company: 'Supabase',
        location: 'Remote',
        salary: '$130k - $160k',
        appliedDate: '3 weeks ago',
        status: 'Applied',
        jobType: 'Full-time',
    },
    {
        id: 'app-5',
        title: 'Frontend Architect',
        company: 'Airbnb',
        location: 'Seattle, WA',
        salary: '$180k - $230k',
        appliedDate: '1 month ago',
        status: 'Rejected',
        jobType: 'Full-time',
    },
];

// Status badge styling map
const STATUS_STYLES: Record<string, { label: string; className: string; icon: any }> = {
    Applied: {
        label: 'Applied',
        className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        icon: Clock,
    },
    Reviewing: {
        label: 'Reviewing',
        className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        icon: Eye,
    },
    Interview: {
        label: 'Interviewing',
        className: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        icon: Sparkles,
    },
    Offer: {
        label: 'Offer Received',
        className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        icon: CheckCircle2,
    },
    Rejected: {
        label: 'Not Selected',
        className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        icon: AlertCircle,
    },
};

export const ApplicationList = ({
    applications = DEFAULT_APPLICATIONS,
    loading = false,
    onView,
    onDelete,
    onStatusChange,
    className,
    ...props
}: ApplicationListProps) => {
    const [appList, setAppList] = useState<ApplicationItem[]>(applications);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    // Filter applications
    const filteredApplications = appList.filter((app) => {
        const matchesSearch =
            app.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.location.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'All' || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Handle application removal
    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setActionLoadingId(id);

        setTimeout(() => {
            setAppList((prev) => prev.filter((app) => app.id !== id));
            setActionLoadingId(null);
            if (onDelete) onDelete(id);
        }, 400);
    };

    // Loading skeleton state
    if (loading) {
        return (
            <div className={cn(
                'p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 space-y-6',
                className
            )}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Skeleton className="h-10 w-64 rounded-2xl bg-muted/60" />
                    <Skeleton className="h-10 w-48 rounded-2xl bg-muted/60" />
                </div>
                <div className="space-y-3">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-white/40 dark:bg-zinc-900/40 border border-white/10 space-y-3">
                            <div className="flex justify-between items-start">
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-52 rounded-lg" />
                                    <Skeleton className="h-4 w-36 rounded-lg" />
                                </div>
                                <Skeleton className="h-6 w-24 rounded-full" />
                            </div>
                            <div className="flex gap-4 pt-2">
                                <Skeleton className="h-5 w-24 rounded-md" />
                                <Skeleton className="h-5 w-28 rounded-md" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                'p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 space-y-6',
                className
            )}
            {...props}
        >
            {/* Header & Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm text-rose-500">
                        <Briefcase className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
                            Job Applications
                            <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2.5 py-0.5 rounded-lg text-xs">
                                {appList.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">Track and manage your ongoing career applications</p>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search title, company..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-10 rounded-2xl bg-background/60 border-white/25 backdrop-blur-sm text-xs font-semibold focus:ring-2 focus:ring-rose-500/50"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-10 px-3 rounded-2xl bg-background/60 border border-white/25 backdrop-blur-sm text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500/50 cursor-pointer shadow-inner"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Applied">Applied</option>
                        <option value="Reviewing">Reviewing</option>
                        <option value="Interview">Interviewing</option>
                        <option value="Offer">Offer</option>
                        <option value="Rejected">Not Selected</option>
                    </select>
                </div>
            </div>

            {/* Applications List */}
            {filteredApplications.length > 0 ? (
                <div className="space-y-3.5">
                    {filteredApplications.map((app) => {
                        const statusConfig = STATUS_STYLES[app.status] || STATUS_STYLES['Applied'];
                        const StatusIcon = statusConfig.icon;

                        return (
                            <div
                                key={app.id}
                                className={cn(
                                    'group relative p-5 rounded-2xl bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl',
                                    'border border-white/20 dark:border-white/10 shadow-md',
                                    'transition-all duration-300 hover:border-rose-500/40 hover:shadow-xl hover:scale-[1.01]'
                                )}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    {/* Left content */}
                                    <div className="space-y-1.5 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h4 className="text-base font-bold text-foreground group-hover:text-rose-500 transition-colors">
                                                {app.title}
                                            </h4>
                                            <Badge
                                                variant="outline"
                                                className={cn('inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-xl text-xs border', statusConfig.className)}
                                            >
                                                <StatusIcon className="h-3.5 w-3.5" />
                                                {statusConfig.label}
                                            </Badge>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5 text-foreground font-bold">
                                                <Building2 className="h-4 w-4 text-rose-500" />
                                                {app.company}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                {app.location}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                Applied {app.appliedDate}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right Actions & Salary */}
                                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
                                        {app.salary && (
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                                                <DollarSign className="h-3.5 w-3.5" />
                                                {app.salary}
                                            </span>
                                        )}

                                        <div className="flex items-center gap-1.5">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    if (onView) onView(app);
                                                }}
                                                className="h-9 px-3.5 rounded-xl font-bold border-white/20 bg-background/50 backdrop-blur-sm hover:bg-rose-500/10 hover:text-rose-600 gap-1.5"
                                            >
                                                <Eye className="h-4 w-4 text-rose-500" />
                                                View
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => handleDelete(app.id, e)}
                                                disabled={actionLoadingId === app.id}
                                                className="h-9 w-9 p-0 rounded-xl text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 transition-colors"
                                                title="Delete application"
                                            >
                                                {actionLoadingId === app.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                                                ) : (
                                                    <Trash2 className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Empty State */
                <div className="text-center py-12 px-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/10 space-y-3.5">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-inner">
                        <FileText className="h-7 w-7" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-base font-bold text-foreground">No applications found</h4>
                        <p className="text-xs font-medium text-muted-foreground max-w-sm mx-auto">
                            {searchQuery || statusFilter !== 'All'
                                ? 'Try adjusting your search query or filter settings to find matching applications.'
                                : 'You have not submitted any applications yet. Start applying to roles to track your progress here.'}
                        </p>
                    </div>
                    <div className="pt-2">
                        <Button
                            asChild
                            size="sm"
                            className="rounded-2xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 px-6 py-5 h-auto"
                        >
                            <Link href="/dashboard/jobs">Explore Open Roles</Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApplicationList;