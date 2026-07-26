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
    CheckCircle2,
    XCircle,
    Trash2,
    Eye,
    Edit3,
    ShieldCheck,
    AlertTriangle,
    Clock,
    Loader2,
    ArrowRight,
    Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface AdminJobItem {
    id: string;
    title: string;
    company: string;
    location: string;
    salary?: string;
    postedDate: string;
    status: 'active' | 'pending' | 'flagged' | 'archived';
    category?: string;
    applicantsCount?: number;
    [key: string]: any;
}

export interface RecentJobsListProps {
    jobs?: AdminJobItem[];
    loading?: boolean;
    onView?: (job: AdminJobItem) => void;
    onEdit?: (job: AdminJobItem) => void;
    onDelete?: (id: string) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
    className?: string;
    [key: string]: any;
}

// Default mock recent jobs for admin oversight
const DEFAULT_ADMIN_JOBS: AdminJobItem[] = [
    {
        id: 'job-admin-1',
        title: 'Senior Full Stack Engineer',
        company: 'Stripe',
        location: 'Remote, US',
        salary: '$170k - $220k',
        postedDate: '15 mins ago',
        status: 'active',
        category: 'Engineering',
        applicantsCount: 24,
    },
    {
        id: 'job-admin-2',
        title: 'Principal AI Researcher',
        company: 'OpenAI',
        location: 'San Francisco, CA',
        salary: '$250k - $350k',
        postedDate: '1 hour ago',
        status: 'pending',
        category: 'Artificial Intelligence',
        applicantsCount: 5,
    },
    {
        id: 'job-admin-3',
        title: 'Frontend React Developer',
        company: 'Vercel',
        location: 'Remote',
        salary: '$130k - $160k',
        postedDate: '3 hours ago',
        status: 'active',
        category: 'Frontend',
        applicantsCount: 42,
    },
    {
        id: 'job-admin-4',
        title: 'Suspicious Crypto Reward Poster',
        company: 'Unknown Entity',
        location: 'Remote',
        salary: '$500k',
        postedDate: '5 hours ago',
        status: 'flagged',
        category: 'Marketing',
        applicantsCount: 0,
    },
    {
        id: 'job-admin-5',
        title: 'Product Designer (UX/UI)',
        company: 'Linear',
        location: 'New York, NY',
        salary: '$140k - $180k',
        postedDate: '1 day ago',
        status: 'active',
        category: 'Design',
        applicantsCount: 18,
    },
];

// Status badge configurations
const STATUS_CONFIGS: Record<string, { label: string; className: string; icon: any }> = {
    active: {
        label: 'Active',
        className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        icon: CheckCircle2,
    },
    pending: {
        label: 'Pending Review',
        className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        icon: Clock,
    },
    flagged: {
        label: 'Flagged',
        className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        icon: AlertTriangle,
    },
    archived: {
        label: 'Archived',
        className: 'bg-muted/50 text-muted-foreground border-white/10',
        icon: XCircle,
    },
};

export const RecentJobs = ({
    jobs = DEFAULT_ADMIN_JOBS,
    loading = false,
    onView,
    onEdit,
    onDelete,
    onStatusChange,
    className,
    ...props
}: RecentJobsListProps) => {
    const [jobList, setJobList] = useState<AdminJobItem[]>(jobs);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    // Filter logic
    const filteredJobs = jobList.filter((job) => {
        const matchesSearch =
            job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.location.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || job.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Handle deletion
    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setActionLoadingId(id);

        setTimeout(() => {
            setJobList((prev) => prev.filter((job) => job.id !== id));
            setActionLoadingId(null);
            if (onDelete) onDelete(id);
        }, 400);
    };

    // Handle status toggle / moderation action
    const handleToggleStatus = (id: string, newStatus: 'active' | 'flagged', e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setActionLoadingId(id);

        setTimeout(() => {
            setJobList((prev) =>
                prev.map((job) => (job.id === id ? { ...job, status: newStatus } : job))
            );
            setActionLoadingId(null);
            if (onStatusChange) onStatusChange(id, newStatus);
        }, 300);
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
                            Recent Job Submissions
                            <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2.5 py-0.5 rounded-lg text-xs">
                                {jobList.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">Monitor, approve, or moderate platform job listings</p>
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
                        <option value="all">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending Review</option>
                        <option value="flagged">Flagged</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>
            </div>

            {/* Jobs List */}
            {filteredJobs.length > 0 ? (
                <div className="space-y-3.5">
                    {filteredJobs.map((job) => {
                        const statusConfig = STATUS_CONFIGS[job.status] || STATUS_CONFIGS['active'];
                        const StatusIcon = statusConfig.icon;

                        return (
                            <div
                                key={job.id}
                                className={cn(
                                    'group relative p-5 rounded-2xl bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl',
                                    'border border-white/20 dark:border-white/10 shadow-md',
                                    'transition-all duration-300 hover:border-rose-500/40 hover:shadow-xl hover:scale-[1.01]'
                                )}
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    {/* Left Content */}
                                    <div className="space-y-1.5 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h4 className="text-base font-bold text-foreground group-hover:text-rose-500 transition-colors">
                                                {job.title}
                                            </h4>
                                            <Badge
                                                variant="outline"
                                                className={cn('inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-xl text-xs border', statusConfig.className)}
                                            >
                                                <StatusIcon className="h-3.5 w-3.5" />
                                                {statusConfig.label}
                                            </Badge>
                                            {job.category && (
                                                <span className="text-[10px] font-semibold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-lg border border-white/10">
                                                    {job.category}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5 text-foreground font-bold">
                                                <Building2 className="h-4 w-4 text-rose-500" />
                                                {job.company}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                {job.location}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                Posted {job.postedDate}
                                            </span>
                                            {job.applicantsCount !== undefined && (
                                                <span className="inline-flex items-center gap-1 text-rose-500 font-bold">
                                                    <Briefcase className="h-3.5 w-3.5" />
                                                    {job.applicantsCount} applicants
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Actions & Salary */}
                                    <div className="flex items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                                        {job.salary && (
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                                                <DollarSign className="h-3.5 w-3.5" />
                                                {job.salary}
                                            </span>
                                        )}

                                        <div className="flex items-center gap-1.5">
                                            {job.status === 'pending' && (
                                                <Button
                                                    size="sm"
                                                    onClick={(e) => handleToggleStatus(job.id, 'active', e)}
                                                    disabled={actionLoadingId === job.id}
                                                    className="h-9 px-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm text-xs gap-1"
                                                >
                                                    Approve
                                                </Button>
                                            )}

                                            {job.status !== 'flagged' ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={(e) => handleToggleStatus(job.id, 'flagged', e)}
                                                    disabled={actionLoadingId === job.id}
                                                    className="h-9 px-3 rounded-xl font-bold border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs"
                                                >
                                                    Flag
                                                </Button>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    onClick={(e) => handleToggleStatus(job.id, 'active', e)}
                                                    disabled={actionLoadingId === job.id}
                                                    className="h-9 px-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                                                >
                                                    Unflag
                                                </Button>
                                            )}

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => handleDelete(job.id, e)}
                                                disabled={actionLoadingId === job.id}
                                                className="h-9 w-9 p-0 rounded-xl text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 transition-colors"
                                                title="Delete job posting"
                                            >
                                                {actionLoadingId === job.id ? (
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
                        <Briefcase className="h-7 w-7" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-base font-bold text-foreground">No job submissions found</h4>
                        <p className="text-xs font-medium text-muted-foreground max-w-sm mx-auto">
                            {searchQuery || statusFilter !== 'all'
                                ? 'Try adjusting your search query or filter settings to view other job listings.'
                                : 'There are no recent job submissions in the system right now.'}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecentJobs;