'use client';

import { useState } from 'react';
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

// Types with flexible any support
export interface SavedJobItem {
    id: string;
    title: string;
    company: string;
    logo?: string;
    location: string;
    salary?: string;
    type?: string;
    savedAt?: string;
    deadline?: string;
    url?: string;
    [key: string]: any;
}

export interface SavedJobsPreviewProps {
    jobs?: SavedJobItem[];
    loading?: boolean;
    maxItems?: number;
    onUnsave?: (id: string) => void;
    onApply?: (job: SavedJobItem) => void;
    className?: string;
    [key: string]: any;
}

// Default mock saved jobs tailored for modern tech roles
const DEFAULT_SAVED_JOBS: SavedJobItem[] = [
    {
        id: 'job-1',
        title: 'Senior Frontend Engineer',
        company: 'Vercel',
        location: 'Remote, US',
        salary: '$140k - $180k',
        type: 'Full-time',
        savedAt: '2 hours ago',
        url: '#',
    },
    {
        id: 'job-2',
        title: 'Next.js React Developer',
        company: 'Supabase',
        location: 'Remote',
        salary: '$120k - $150k',
        type: 'Full-time',
        savedAt: '1 day ago',
        url: '#',
    },
    {
        id: 'job-3',
        title: 'UI/UX Frontend Specialist',
        company: 'Linear',
        location: 'San Francisco, CA',
        salary: '$150k - $190k',
        type: 'Full-time',
        savedAt: '3 days ago',
        url: '#',
    },
];

export const SavedJobsPreview = ({
    jobs = DEFAULT_SAVED_JOBS,
    loading = false,
    maxItems = 3,
    onUnsave,
    onApply,
    className,
    ...props
}: SavedJobsPreviewProps) => {
    const [savedJobsList, setSavedJobsList] = useState<SavedJobItem[]>(jobs);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

    // Handle unsave/remove job locally if no handler provided
    const handleRemove = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setActionLoadingId(id);

        setTimeout(() => {
            setSavedJobsList((prev) => prev.filter((job) => job.id !== id));
            setActionLoadingId(null);
            if (onUnsave) onUnsave(id);
        }, 400);
    };

    const displayedJobs = savedJobsList.slice(0, maxItems);

    // Loading skeleton state
    if (loading) {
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
            {...props}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm text-rose-500">
                        <Bookmark className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black tracking-tight text-foreground flex items-center gap-2">
                            Saved Jobs
                            <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2 py-0.5 rounded-lg text-xs">
                                {savedJobsList.length}
                            </Badge>
                        </h3>
                        <p className="text-xs font-semibold text-muted-foreground">Quick access to your bookmarked positions</p>
                    </div>
                </div>

                <Link
                    href="/dashboard/saved-jobs"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:underline transition-colors group"
                >
                    View All
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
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
                                    <div className="flex items-center gap-2">
                                        <h4 className="text-sm font-bold text-foreground group-hover:text-rose-500 transition-colors">
                                            {job.title}
                                        </h4>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground pt-0.5">
                                        <span className="inline-flex items-center gap-1 text-foreground font-semibold">
                                            <Building2 className="h-3.5 w-3.5 text-rose-500" />
                                            {job.company}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                            {job.location}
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
                                    {job.salary && (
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
                                            else if (job.url) window.open(job.url, '_blank');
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
                            <Link href="/dashboard/jobs">Browse Jobs</Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedJobsPreview;