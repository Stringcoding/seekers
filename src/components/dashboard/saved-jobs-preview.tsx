'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Bookmark,
    Briefcase,
    Building2,
    MapPin,
    DollarSign,
    Clock,
    ArrowRight,
    ExternalLink,
    Trash2,
    Sparkles,
    Loader2,
    CheckCircle2,
    BookmarkCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

export interface SavedJobItem {
    id: string;
    job_id?: string;
    title: string;
    company: string;
    company_id?: string;
    logo?: string;
    company_logo?: string;
    location: string;
    salary?: string;
    salary_min?: number;
    salary_max?: number;
    salary_currency?: string;
    type?: string;
    employment_type?: string;
    savedAt?: string;
    created_at?: string;
    deadline?: string;
    url?: string;
    slug?: string;
    is_remote?: boolean;
    is_featured?: boolean;
    is_urgent?: boolean;
    [key: string]: any;
}

export interface SavedJobsPreviewProps {
    jobs?: SavedJobItem[];
    loading?: boolean;
    maxItems?: number;
    onUnsave?: (id: string) => void;
    onApply?: (job: SavedJobItem) => void;
    className?: string;
    showViewAll?: boolean;
    title?: string;
    subtitle?: string;
}

// =============================================
// COMPONENT
// =============================================

export const SavedJobsPreview = ({
    jobs: initialJobs,
    loading: initialLoading = false,
    maxItems = 3,
    onUnsave,
    onApply,
    className,
    showViewAll = true,
    title = 'Saved Jobs',
    subtitle = 'Quick access to your bookmarked positions',
}: SavedJobsPreviewProps) => {
    const { user, loading: authLoading } = useAuth();

    const { addError, addSuccess } = useToast();
    const supabase = createClient();

    const [savedJobs, setSavedJobs] = useState<SavedJobItem[]>(initialJobs || []);
    const [loading, setLoading] = useState(initialLoading || !initialJobs);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    // Fetch saved jobs from Supabase
    useEffect(() => {
        if (!user) {
            setSavedJobs([]);
            setLoading(false);
            return;
        }

        if (initialJobs && initialJobs.length > 0) {
            setSavedJobs(initialJobs);
            setLoading(false);
            return;
        }

        const fetchSavedJobs = async () => {
            setLoading(true);

            try {
                const { data, error } = await supabase
                    .from('saved_jobs')
                    .select(`
                        id,
                        job_id,
                        created_at,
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
                            is_remote,
                            is_featured,
                            is_urgent,
                            companies (
                                id,
                                name,
                                slug,
                                logo_url
                            )
                        )
                    `)
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })
                    .limit(maxItems || 5);

                if (error) throw error;

                const transformedJobs: SavedJobItem[] = (data || []).map((item: any) => {
                    const job = item.jobs;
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
                        id: item.id,
                        job_id: item.job_id,
                        title: job?.title || 'Unknown Position',
                        company: company?.name || 'Unknown Company',
                        company_id: company?.id,
                        location: job?.location || 'Remote',
                        salary: salaryDisplay,
                        salary_min: job?.salary_min,
                        salary_max: job?.salary_max,
                        salary_currency: job?.salary_currency,
                        type: job?.employment_type?.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Full-time',
                        employment_type: job?.employment_type,
                        slug: job?.slug,
                        is_remote: job?.is_remote || false,
                        is_featured: job?.is_featured || false,
                        is_urgent: job?.is_urgent || false,
                        created_at: item.created_at,
                        savedAt: new Date(item.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                        }),
                    };
                });

                setSavedJobs(transformedJobs);

            } catch (error: any) {
                console.error('Error fetching saved jobs:', error);
                addError('Failed to load saved jobs');
            } finally {
                setLoading(false);
            }
        };

        fetchSavedJobs();
    }, [user, initialJobs, supabase, addError, maxItems]);

    // Handle unsave/remove job
    const handleRemove = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        setActionLoadingId(id);

        try {
            const { error } = await supabase
                .from('saved_jobs')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setSavedJobs((prev) => prev.filter((job) => job.id !== id));
            addSuccess('Job removed from saved list');
            onUnsave?.(id);
        } catch (error: any) {
            console.error('Error removing saved job:', error);
            addError('Failed to remove job');
        } finally {
            setActionLoadingId(null);
        }
    };

    const displayedJobs = savedJobs.slice(0, maxItems);

    // Loading skeleton state
    if (loading || authLoading) {
        return (
            <div className={cn(
                'p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 space-y-6',
                className
            )}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Skeleton className="h-10 w-10 rounded-2xl bg-rose-500/10" />
                        <Skeleton className="h-6 w-32 rounded-xl" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-lg" />
                </div>
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 border border-white/10 space-y-3">
                            <div className="flex justify-between items-start">
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-44 rounded-lg" />
                                    <Skeleton className="h-4 w-28 rounded-lg" />
                                </div>
                                <Skeleton className="h-8 w-8 rounded-xl" />
                            </div>
                            <div className="flex gap-2 pt-2">
                                <Skeleton className="h-5 w-20 rounded-md" />
                                <Skeleton className="h-5 w-24 rounded-md" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            'p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 space-y-5',
            className
        )}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm text-rose-500">
                        <Bookmark className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2">
                            {title}
                            <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2 py-0.5 rounded-lg text-xs">
                                {savedJobs.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">{subtitle}</p>
                    </div>
                </div>

                {showViewAll && savedJobs.length > 0 && (
                    <Link
                        href="/dashboard/saved-jobs"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:underline transition-colors group"
                    >
                        View All
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                )}
            </div>

            {/* Content List */}
            {displayedJobs.length > 0 ? (
                <div className="space-y-3">
                    {displayedJobs.map((job) => (
                        <div
                            key={job.id}
                            className={cn(
                                'group relative p-4 rounded-2xl bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl',
                                'border border-white/20 dark:border-white/10 shadow-md',
                                'transition-all duration-300 hover:border-rose-500/40 hover:shadow-xl hover:scale-[1.01]'
                            )}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="text-sm font-bold text-foreground group-hover:text-rose-500 transition-colors">
                                            {job.title}
                                        </h4>
                                        {job.is_featured && (
                                            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500 text-[10px] font-bold border border-amber-500/20">
                                                <Sparkles className="h-2.5 w-2.5 inline mr-0.5" />
                                                Featured
                                            </span>
                                        )}
                                        {job.is_urgent && (
                                            <span className="px-1.5 py-0.5 rounded-md bg-rose-500/10 text-rose-500 text-[10px] font-bold border border-rose-500/20 animate-pulse">
                                                Urgent
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground pt-0.5">
                                        <span className="inline-flex items-center gap-1 text-foreground font-semibold">
                                            <Building2 className="h-3.5 w-3.5 text-rose-500" />
                                            {job.company}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                            {job.is_remote ? 'Remote' : job.location}
                                        </span>
                                    </div>
                                </div>

                                {/* Action buttons */}
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => handleRemove(job.id, e)}
                                        disabled={actionLoadingId === job.id}
                                        className="h-8 w-8 p-0 rounded-xl hover:bg-rose-500/10 hover:text-rose-600 text-muted-foreground transition-colors"
                                        title="Remove from saved"
                                    >
                                        {actionLoadingId === job.id ? (
                                            <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                                        ) : (
                                            <Trash2 className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {/* Tags & Meta */}
                            <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-white/10 dark:border-white/5">
                                <div className="flex items-center gap-2">
                                    {job.salary && job.salary !== 'N/A' && (
                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                                            <DollarSign className="h-3 w-3" />
                                            {job.salary}
                                        </span>
                                    )}
                                    {job.type && (
                                        <span className="text-xs font-semibold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-lg border border-white/10">
                                            {job.type}
                                        </span>
                                    )}
                                    {job.is_remote && (
                                        <span className="text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                                            Remote
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    {job.savedAt && (
                                        <span className="text-[10px] font-semibold text-muted-foreground/80 flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            Saved {job.savedAt}
                                        </span>
                                    )}
                                    <Button
                                        size="sm"
                                        onClick={() => {
                                            if (onApply) onApply(job);
                                            else if (job.slug) {
                                                window.location.href = `/jobs/${job.slug}`;
                                            }
                                        }}
                                        className="h-7 px-3 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-500/20 gap-1 ml-1"
                                    >
                                        Apply
                                        <ExternalLink className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* Empty State */
                <div className="text-center py-10 px-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/10 space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-inner">
                        <BookmarkCheck className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-sm font-bold text-foreground">No saved jobs yet</h4>
                        <p className="text-xs font-medium text-muted-foreground max-w-xs mx-auto">
                            Explore open positions and bookmark your favorite roles to track them here.
                        </p>
                    </div>
                    <div className="pt-2">
                        <Button
                            asChild
                            size="sm"
                            className="rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 px-5"
                        >
                            <Link href="/jobs">Browse Jobs</Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedJobsPreview;