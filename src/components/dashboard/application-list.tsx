'use client';

import { useState, useEffect } from 'react';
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
    FileText,
    X,
    ChevronDown,
    RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface ApplicationItem {
    id: string;
    job_id: string;
    title: string;
    company: string;
    company_id?: string;
    location: string;
    salary?: string;
    salary_min?: number;
    salary_max?: number;
    salary_currency?: string;
    appliedDate: string;
    applied_at: string;
    status: 'pending' | 'reviewed' | 'interview' | 'offered' | 'accepted' | 'rejected' | 'withdrawn';
    jobType?: string;
    employment_type?: string;
    logo?: string;
    company_logo?: string;
    notes?: string;
    referral_code?: string;
    referred?: boolean;
    slug?: string;
}

export interface ApplicationListProps {
    applications?: ApplicationItem[];
    loading?: boolean;
    limit?: number;
    onView?: (app: ApplicationItem) => void;
    onDelete?: (id: string) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
    className?: string;
    showFilters?: boolean;
    showSearch?: boolean;
    emptyMessage?: string;
}

// =============================================
// CONSTANTS
// =============================================

// Status badge styling map
const STATUS_STYLES: Record<string, { label: string; className: string; icon: any }> = {
    pending: {
        label: 'Pending',
        className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        icon: Clock,
    },
    reviewed: {
        label: 'Reviewed',
        className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        icon: Eye,
    },
    interview: {
        label: 'Interviewing',
        className: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        icon: Sparkles,
    },
    offered: {
        label: 'Offer Extended',
        className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        icon: CheckCircle2,
    },
    accepted: {
        label: 'Accepted',
        className: 'bg-emerald-600/10 text-emerald-600 border-emerald-600/20',
        icon: CheckCircle2,
    },
    rejected: {
        label: 'Not Selected',
        className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        icon: AlertCircle,
    },
    withdrawn: {
        label: 'Withdrawn',
        className: 'bg-muted/50 text-muted-foreground border-border/40',
        icon: X,
    },
};

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'reviewed', label: 'Reviewed' },
    { value: 'interview', label: 'Interviewing' },
    { value: 'offered', label: 'Offer Extended' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'rejected', label: 'Not Selected' },
    { value: 'withdrawn', label: 'Withdrawn' },
];

// =============================================
// COMPONENT
// =============================================

export const ApplicationList = ({
    applications: initialApplications,
    loading: initialLoading = false,
    limit,
    onView,
    onDelete,
    onStatusChange,
    className,
    showFilters = true,
    showSearch = true,
    emptyMessage = 'No applications found',
}: ApplicationListProps) => {
    const { user, loading: authLoading } = useAuth();

    const { addError, addSuccess } = useToast();
    const supabase = createClient();

    const [applications, setApplications] = useState<ApplicationItem[]>(initialApplications || []);
    const [loading, setLoading] = useState(initialLoading || !initialApplications);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // Fetch applications from Supabase
    useEffect(() => {
        if (!user) {
            setApplications([]);
            setLoading(false);
            return;
        }

        if (initialApplications && initialApplications.length > 0) {
            setApplications(initialApplications);
            setLoading(false);
            return;
        }

        const fetchApplications = async () => {
            setLoading(true);

            try {
                let query = supabase
                    .from('applications')
                    .select(`
                        id,
                        job_id,
                        status,
                        referred,
                        referral_code,
                        notes,
                        applied_at,
                        jobs (
                            id,
                            title,
                            slug,
                            location,
                            salary,
                            salary_min,
                            salary_max,
                            salary_currency,
                            employment_type,
                            companies (
                                id,
                                name,
                                slug,
                                logo_url
                            )
                        )
                    `)
                    .eq('user_id', user.id)
                    .order('applied_at', { ascending: false });

                if (limit) {
                    query = query.limit(limit);
                }

                const { data, error } = await query;

                if (error) throw error;

                const transformedApps: ApplicationItem[] = (data || []).map((app: any) => {
                    const job = app.jobs;
                    const company = job?.companies;

                    // Format salary
                    let salaryDisplay = 'N/A';
                    if (job?.salary) {
                        salaryDisplay = job.salary;
                    } else if (job?.salary_min && job?.salary_max) {
                        const currency = job.salary_currency || '$';
                        salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
                    }

                    return {
                        id: app.id,
                        job_id: app.job_id,
                        title: job?.title || 'Unknown Position',
                        company: company?.name || 'Unknown Company',
                        company_id: company?.id,
                        location: job?.location || 'Remote',
                        salary: salaryDisplay,
                        salary_min: job?.salary_min,
                        salary_max: job?.salary_max,
                        salary_currency: job?.salary_currency,
                        appliedDate: new Date(app.applied_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        }),
                        applied_at: app.applied_at,
                        status: app.status || 'pending',
                        jobType: job?.employment_type?.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Full-time',
                        employment_type: job?.employment_type,
                        logo: company?.logo_url,
                        company_logo: company?.logo_url,
                        notes: app.notes,
                        referral_code: app.referral_code,
                        referred: app.referred || false,
                        slug: job?.slug,
                    };
                });

                setApplications(transformedApps);

            } catch (error: any) {
                console.error('Error fetching applications:', error);
                addError('Failed to load applications');
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, [user, initialApplications, supabase, addError, limit]);

    // Filter applications
    const filteredApplications = applications.filter((app) => {
        const matchesSearch =
            app.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.location.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Handle application removal
    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Are you sure you want to delete this application?')) return;

        setActionLoadingId(id);

        try {
            const { error } = await supabase
                .from('applications')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setApplications((prev) => prev.filter((app) => app.id !== id));
            addSuccess('Application deleted successfully');
            onDelete?.(id);
        } catch (error: any) {
            console.error('Error deleting application:', error);
            addError('Failed to delete application');
        } finally {
            setActionLoadingId(null);
        }
    };

    // Handle refresh
    const handleRefresh = async () => {
        setRefreshing(true);
        // Re-fetch will be triggered by the useEffect
        // For now, just reload the page or re-fetch data
        window.location.reload();
    };

    // Get status display
    const getStatusDisplay = (status: string) => {
        return STATUS_STYLES[status] || STATUS_STYLES['pending'];
    };

    // Loading skeleton state
    if (loading || authLoading) {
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
                                {applications.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">Track and manage your ongoing career applications</p>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {showSearch && (
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search title, company..."
                                value={searchQuery}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                                className="pl-10 h-10 rounded-2xl bg-background/60 border-white/25 backdrop-blur-sm text-xs font-semibold focus:ring-2 focus:ring-rose-500/50"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    )}

                    {showFilters && (
                        <select
                            value={statusFilter}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
                            className="h-10 px-3 rounded-2xl bg-background/60 border border-white/25 backdrop-blur-sm text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500/50 cursor-pointer shadow-inner"
                        >
                            {STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    )}

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="h-10 rounded-2xl bg-background/60 border-white/25 backdrop-blur-sm text-xs font-semibold gap-1.5"
                    >
                        <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Applications List */}
            {filteredApplications.length > 0 ? (
                <div className="space-y-3.5">
                    {filteredApplications.map((app) => {
                        const statusConfig = getStatusDisplay(app.status);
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
                                            {app.referred && (
                                                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px] px-1.5 py-0.5 rounded-lg">
                                                    Referral
                                                </Badge>
                                            )}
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

                                        {app.notes && (
                                            <p className="text-xs text-muted-foreground/70 italic line-clamp-1">
                                                "{app.notes}"
                                            </p>
                                        )}
                                    </div>

                                    {/* Right Actions & Salary */}
                                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
                                        {app.salary && app.salary !== 'N/A' && (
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
                                                    else if (app.slug) {
                                                        window.location.href = `/jobs/${app.slug}`;
                                                    }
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
                            {searchQuery || statusFilter !== 'all'
                                ? 'Try adjusting your search query or filter settings to find matching applications.'
                                : emptyMessage}
                        </p>
                    </div>
                    <div className="pt-2">
                        <Button
                            asChild
                            size="sm"
                            className="rounded-2xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 px-6 py-5 h-auto"
                        >
                            <Link href="/jobs">Explore Open Roles</Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApplicationList;