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
    Plus,
    RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

export interface AdminJobItem {
    id: string;
    title: string;
    company: string;
    company_id?: string;
    location: string;
    salary?: string;
    salary_min?: number;
    salary_max?: number;
    salary_currency?: string;
    postedDate: string;
    posted_at?: string;
    status: 'active' | 'pending' | 'flagged' | 'archived';
    category?: string;
    categories?: string[];
    applicantsCount?: number;
    applications_count?: number;
    slug?: string;
    is_featured?: boolean;
    is_urgent?: boolean;
    [key: string]: any;
}

export interface RecentJobsListProps {
    jobs?: AdminJobItem[];
    loading?: boolean;
    limit?: number;
    onView?: (job: AdminJobItem) => void;
    onEdit?: (job: AdminJobItem) => void;
    onDelete?: (id: string) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
    className?: string;
    showActions?: boolean;
    showFilters?: boolean;
    showSearch?: boolean;
    [key: string]: any;
}

// =============================================
// CONSTANTS
// =============================================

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

// =============================================
// COMPONENT
// =============================================

export const RecentJobs = ({
    jobs: initialJobs,
    loading: initialLoading = false,
    limit = 5,
    onView,
    onEdit,
    onDelete,
    onStatusChange,
    className,
    showActions = true,
    showFilters = true,
    showSearch = true,
    ...props
}: RecentJobsListProps) => {
    const { user, loading: authLoading, isAdmin } = useAuth();

    const { addError, addSuccess } = useToast();
    const supabase = createClient();

    const [jobs, setJobs] = useState<AdminJobItem[]>(initialJobs || []);
    const [loading, setLoading] = useState(initialLoading || !initialJobs);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // Fetch recent jobs from Supabase
    useEffect(() => {
        // Skip if not admin
        if (!isAdmin) {
            setLoading(false);
            return;
        }

        // Use provided jobs if available
        if (initialJobs && initialJobs.length > 0) {
            setJobs(initialJobs);
            setLoading(false);
            return;
        }

        const fetchRecentJobs = async () => {
            setLoading(true);

            try {
                const { data, error } = await supabase
                    .from('jobs')
                    .select(`
                        id,
                        title,
                        slug,
                        company_id,
                        location,
                        salary,
                        salary_min,
                        salary_max,
                        salary_currency,
                        posted_at,
                        employment_type,
                        is_active,
                        is_featured,
                        is_urgent,
                        companies (
                            id,
                            name,
                            slug,
                            logo_url
                        )
                    `)
                    .order('posted_at', { ascending: false })
                    .limit(limit || 5);

                if (error) throw error;

                // Get application counts and categories for each job
                const jobsWithDetails = await Promise.all(
                    (data || []).map(async (job: any) => {
                        // Get application count
                        const { count: appCount } = await supabase
                            .from('applications')
                            .select('*', { count: 'exact', head: true })
                            .eq('job_id', job.id);

                        // Get categories
                        const { data: catData } = await supabase
                            .from('job_categories')
                            .select(`
                                categories (
                                    name
                                )
                            `)
                            .eq('job_id', job.id);

                        const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || [];

                        // Map status
                        let status: 'active' | 'pending' | 'flagged' | 'archived' = 'pending';
                        if (job.is_active === true) status = 'active';
                        else if (job.is_active === false) status = 'archived';

                        // Format salary
                        let salaryDisplay = 'N/A';
                        if (job.salary) {
                            salaryDisplay = job.salary;
                        } else if (job.salary_min && job.salary_max) {
                            const currency = job.salary_currency || '$';
                            salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
                        }

                        return {
                            id: job.id,
                            title: job.title,
                            slug: job.slug,
                            company: job.companies?.name || 'Unknown Company',
                            company_id: job.company_id,
                            location: job.location || 'Remote',
                            salary: salaryDisplay,
                            salary_min: job.salary_min,
                            salary_max: job.salary_max,
                            salary_currency: job.salary_currency,
                            postedDate: new Date(job.posted_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                            }),
                            posted_at: job.posted_at,
                            status: status,
                            category: categories.length > 0 ? categories[0] : 'General',
                            categories: categories,
                            applicantsCount: appCount || 0,
                            applications_count: appCount || 0,
                            is_featured: job.is_featured || false,
                            is_urgent: job.is_urgent || false,
                        };
                    })
                );

                setJobs(jobsWithDetails);

            } catch (error: any) {
                console.error('Error fetching recent jobs:', error);
                addError('Failed to load recent jobs');
            } finally {
                setLoading(false);
            }
        };

        fetchRecentJobs();
    }, [initialJobs, isAdmin, supabase, addError, limit]);

    // Filter logic
    const filteredJobs = jobs.filter((job) => {
        const matchesSearch =
            job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.location.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || job.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Handle deletion
    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;

        setActionLoadingId(id);

        try {
            const { error } = await supabase
                .from('jobs')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setJobs((prev) => prev.filter((job) => job.id !== id));
            addSuccess('Job deleted successfully');
            onDelete?.(id);
        } catch (error: any) {
            console.error('Error deleting job:', error);
            addError('Failed to delete job');
        } finally {
            setActionLoadingId(null);
        }
    };

    // Handle status toggle
    const handleToggleStatus = async (id: string, newStatus: 'active' | 'flagged', e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        setActionLoadingId(id);

        try {
            const isActive = newStatus === 'active';
            const { error } = await supabase
                .from('jobs')
                .update({
                    is_active: isActive,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', id);

            if (error) throw error;

            setJobs((prev) =>
                prev.map((job) =>
                    job.id === id
                        ? { ...job, status: newStatus }
                        : job
                )
            );

            addSuccess(`Job ${newStatus === 'active' ? 'approved' : 'flagged'}`);
            onStatusChange?.(id, newStatus);
        } catch (error: any) {
            console.error('Error updating job status:', error);
            addError('Failed to update job status');
        } finally {
            setActionLoadingId(null);
        }
    };

    // Handle refresh
    const handleRefresh = async () => {
        setRefreshing(true);
        // Re-fetch by clearing and re-fetching
        const fetchJobs = async () => {
            try {
                const { data, error } = await supabase
                    .from('jobs')
                    .select(`
                        id,
                        title,
                        slug,
                        company_id,
                        location,
                        salary,
                        salary_min,
                        salary_max,
                        salary_currency,
                        posted_at,
                        employment_type,
                        is_active,
                        is_featured,
                        is_urgent,
                        companies (
                            id,
                            name,
                            slug,
                            logo_url
                        )
                    `)
                    .order('posted_at', { ascending: false })
                    .limit(limit || 5);

                if (error) throw error;

                const jobsWithDetails = await Promise.all(
                    (data || []).map(async (job: any) => {
                        const { count: appCount } = await supabase
                            .from('applications')
                            .select('*', { count: 'exact', head: true })
                            .eq('job_id', job.id);

                        let status: 'active' | 'pending' | 'flagged' | 'archived' = 'pending';
                        if (job.is_active === true) status = 'active';
                        else if (job.is_active === false) status = 'archived';

                        let salaryDisplay = 'N/A';
                        if (job.salary) {
                            salaryDisplay = job.salary;
                        } else if (job.salary_min && job.salary_max) {
                            const currency = job.salary_currency || '$';
                            salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
                        }

                        return {
                            id: job.id,
                            title: job.title,
                            slug: job.slug,
                            company: job.companies?.name || 'Unknown Company',
                            company_id: job.company_id,
                            location: job.location || 'Remote',
                            salary: salaryDisplay,
                            postedDate: new Date(job.posted_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                            }),
                            posted_at: job.posted_at,
                            status: status,
                            applicantsCount: appCount || 0,
                            is_featured: job.is_featured || false,
                            is_urgent: job.is_urgent || false,
                        };
                    })
                );

                setJobs(jobsWithDetails);
                setRefreshing(false);
                addSuccess('Jobs refreshed');
            } catch (error: any) {
                console.error('Error refreshing jobs:', error);
                addError('Failed to refresh jobs');
                setRefreshing(false);
            }
        };

        await fetchJobs();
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

    // Not admin view
    if (!isAdmin) {
        return (
            <div className={cn(
                'p-8 text-center rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10',
                className
            )}>
                <ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-lg font-bold text-foreground">Access Restricted</h3>
                <p className="text-sm text-muted-foreground">Admin privileges required to view recent jobs.</p>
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
                                {jobs.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">Monitor, approve, or moderate platform job listings</p>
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
                                    <XCircle className="h-3.5 w-3.5" />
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
                            <option value="all">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="pending">Pending Review</option>
                            <option value="flagged">Flagged</option>
                            <option value="archived">Archived</option>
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

                    <Link href="/admin/jobs/new">
                        <Button
                            size="sm"
                            className="h-10 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 gap-1.5"
                        >
                            <Plus className="h-4 w-4" />
                            New Job
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Jobs List */}
            {filteredJobs.length > 0 ? (
                <div className="space-y-3.5">
                    {filteredJobs.map((job) => {
                        const statusConfig = STATUS_CONFIGS[job.status] || STATUS_CONFIGS['pending'];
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
                                            <Link href={`/jobs/${job.slug}`} target="_blank">
                                                <h4 className="text-base font-bold text-foreground group-hover:text-rose-500 transition-colors hover:underline">
                                                    {job.title}
                                                </h4>
                                            </Link>
                                            <Badge
                                                variant="outline"
                                                className={cn('inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-xl text-xs border', statusConfig.className)}
                                            >
                                                <StatusIcon className="h-3.5 w-3.5" />
                                                {statusConfig.label}
                                            </Badge>
                                            {job.is_featured && (
                                                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                                                    Featured
                                                </span>
                                            )}
                                            {job.is_urgent && (
                                                <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-lg border border-rose-500/20 animate-pulse">
                                                    Urgent
                                                </span>
                                            )}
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
                                        {job.salary && job.salary !== 'N/A' && (
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                                                <DollarSign className="h-3.5 w-3.5" />
                                                {job.salary}
                                            </span>
                                        )}

                                        {showActions && (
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

                                                {job.status !== 'flagged' && job.status !== 'archived' ? (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={(e) => handleToggleStatus(job.id, 'flagged', e)}
                                                        disabled={actionLoadingId === job.id}
                                                        className="h-9 px-3 rounded-xl font-bold border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs"
                                                    >
                                                        Flag
                                                    </Button>
                                                ) : job.status === 'flagged' && (
                                                    <Button
                                                        size="sm"
                                                        onClick={(e) => handleToggleStatus(job.id, 'active', e)}
                                                        disabled={actionLoadingId === job.id}
                                                        className="h-9 px-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                                                    >
                                                        Unflag
                                                    </Button>
                                                )}

                                                <Link href={`/admin/jobs/${job.id}/edit`}>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-9 w-9 p-0 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                                                        title="Edit job"
                                                    >
                                                        <Edit3 className="h-4 w-4" />
                                                    </Button>
                                                </Link>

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
                                        )}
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
                    <div className="pt-2">
                        <Link href="/admin/jobs/new">
                            <Button
                                size="sm"
                                className="rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 px-5"
                            >
                                <Plus className="h-4 w-4 mr-1.5" />
                                Create Job
                            </Button>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecentJobs;