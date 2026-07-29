'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Briefcase,
    Search,
    Grid3x3,
    List,
    ChevronDown,
    Clock,
    Zap,
    X,
    Shield,
    Rocket,
    ArrowLeft,
    Hash,
    BookOpen,
    SlidersHorizontal,
    Globe,
    Code,
    PenTool,
    Calculator,
    FlaskConical,
    Brain,
    DollarSign,
    Award,
    Heart,
    Eye,
    Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';

// =============================================
// TYPES
// =============================================

interface Job {
    id: string;
    title: string;
    slug: string;
    company: string;
    companyLogo: string;
    companyId?: string;
    location: string;
    salary: string;
    salaryMin: number;
    salaryMax: number;
    salaryCurrency: string;
    salaryType: 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task';
    postedAt: string;
    postedTime: string;
    type: 'contract' | 'full-time' | 'part-time' | 'one-time-gig' | 'freelance';
    category: string[];
    isFeatured: boolean;
    isRemote: boolean;
    isUrgent: boolean;
    // ✅ FIX: Change from null to undefined to match JobCard expected type
    experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
    views: number;
    applicationCount: number;
}

interface CategoryInfo {
    icon: React.ReactNode;
    description: string;
    name: string;
}

// =============================================
// CONSTANTS
// =============================================

const CATEGORY_INFO: Record<string, CategoryInfo> = {
    'writing': {
        icon: <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'AI content writing, technical copywriting, and prompt drafting roles.',
        name: 'Writing'
    },
    'languages': {
        icon: <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Multilingual AI model training, localization, and language evaluation.',
        name: 'Languages'
    },
    'stem': {
        icon: <Rocket className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
        description: 'Science, Technology, Engineering, and Math research and AI training.',
        name: 'STEM'
    },
    'programming': {
        icon: <Code className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        description: 'Software development, code review, and algorithmic training for LLMs.',
        name: 'Programming'
    },
    'data-annotation': {
        icon: <Hash className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
        description: 'Data labeling, reinforcement learning (RLHF), and quality auditing.',
        name: 'Data Annotation'
    },
    'prompt-engineering': {
        icon: <PenTool className="h-6 w-6 text-pink-600 dark:text-pink-400" />,
        description: 'Crafting complex system prompts, evaluation benchmarks, and workflows.',
        name: 'Prompt Engineering'
    },
    'cybersecurity': {
        icon: <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />,
        description: 'Red-teaming, security analysis, and vulnerability testing for AI systems.',
        name: 'Cybersecurity'
    },
    'healthcare': {
        icon: <Heart className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
        description: 'Medical AI evaluation, clinical dataset labeling, and health research.',
        name: 'Healthcare'
    },
    'finance': {
        icon: <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />,
        description: 'Financial modeling, quantitative analysis, and economics AI evaluation.',
        name: 'Finance'
    },
    'legal': {
        icon: <Award className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'Legal compliance research, contract analysis, and legal AI training.',
        name: 'Legal'
    },
    'mathematics': {
        icon: <Calculator className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Advanced math reasoning, step-by-step problem evaluation, and proofing.',
        name: 'Mathematics'
    },
    'physics': {
        icon: <Rocket className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
        description: 'Theoretical physics computational modeling and scientific reasoning.',
        name: 'Physics'
    },
    'chemistry': {
        icon: <FlaskConical className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
        description: 'Molecular modeling, chemical synthesis validation, and research.',
        name: 'Chemistry'
    },
    'ai-safety': {
        icon: <Shield className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
        description: 'AI alignment, ethical safety frameworks, and risk evaluation.',
        name: 'AI Safety'
    },
    'machine-learning': {
        icon: <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'Core ML engineering, fine-tuning, model architecture, and infrastructure.',
        name: 'Machine Learning'
    },
    'software-engineering': {
        icon: <Code className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        description: 'Building tools, evaluation pipelines, and integrations for AI models.',
        name: 'Software Engineering'
    },
    'business': {
        icon: <Briefcase className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Strategic consulting, market analysis, and enterprise AI workflows.',
        name: 'Business'
    },
    'general-ai': {
        icon: <Brain className="h-6 w-6 text-primary" />,
        description: 'General AI training, evaluation, and annotation roles across multiple domains.',
        name: 'General AI'
    },
    'translation': {
        icon: <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Translation, localization, and cross-lingual AI model training.',
        name: 'Translation'
    },
    'linguistics': {
        icon: <BookOpen className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
        description: 'Linguistic analysis, semantics, and natural language understanding.',
        name: 'Linguistics'
    },
    'ai-writing': {
        icon: <PenTool className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'AI content generation, copywriting, and creative writing evaluation.',
        name: 'AI Writing'
    },
    'coding': {
        icon: <Code className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        description: 'Coding, programming, and software development for AI systems.',
        name: 'Coding'
    },
    'computer-vision': {
        icon: <Eye className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
        description: 'Computer vision, image recognition, and visual AI training.',
        name: 'Computer Vision'
    },
};

const getCategoryDisplayName = (slug: string): string => {
    return CATEGORY_INFO[slug]?.name || slug.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

// =============================================
// COMPONENT
// =============================================

export default function CategoryPage() {
    const params = useParams();
    const router = useRouter();

    const { addError, addSuccess } = useToast();
    const { user } = useAuth();
    const supabase = createClient();

    const slug = (params?.slug as string) || '';

    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [categoryName, setCategoryName] = useState('');
    const [categoryInfo, setCategoryInfo] = useState<CategoryInfo | null>(null);

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [sortBy, setSortBy] = useState('newest');
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

    // Fetch jobs for this category
    useEffect(() => {
        const fetchCategoryJobs = async () => {
            setIsLoading(true);

            try {
                // 1. Get category ID from slug
                const { data: categoryData, error: categoryError } = await supabase
                    .from('categories')
                    .select('id, name, icon, description')
                    .eq('slug', slug)
                    .eq('is_active', true)
                    .single();

                if (categoryError) throw categoryError;

                setCategoryName(categoryData.name);
                setCategoryInfo({
                    icon: CATEGORY_INFO[slug]?.icon || <Hash className="h-6 w-6 text-primary" />,
                    description: categoryData.description || CATEGORY_INFO[slug]?.description || `Explore ${categoryData.name} opportunities.`,
                    name: categoryData.name,
                });

                // 2. Get jobs linked to this category via job_categories
                const { data: jobCategoryData, error: jobCategoryError } = await supabase
                    .from('job_categories')
                    .select('job_id')
                    .eq('category_id', categoryData.id);

                if (jobCategoryError) throw jobCategoryError;

                const jobIds = jobCategoryData?.map(item => item.job_id) || [];

                if (jobIds.length === 0) {
                    setJobs([]);
                    setIsLoading(false);
                    return;
                }

                // 3. Get job details with company info
                const { data: jobsData, error: jobsError } = await supabase
                    .from('jobs')
                    .select(`
                        id,
                        title,
                        slug,
                        location,
                        salary,
                        salary_min,
                        salary_max,
                        salary_currency,
                        salary_type,
                        posted_at,
                        employment_type,
                        is_featured,
                        is_remote,
                        is_urgent,
                        experience_level,
                        views,
                        applications_count,
                        companies (
                            id,
                            name,
                            slug,
                            logo_url
                        )
                    `)
                    .in('id', jobIds)
                    .eq('is_active', true);

                if (jobsError) throw jobsError;

                // 4. Get categories for each job
                const jobsWithCategories = await Promise.all(
                    (jobsData || []).map(async (job: any) => {
                        const { data: catData } = await supabase
                            .from('job_categories')
                            .select(`
                                categories (
                                    name
                                )
                            `)
                            .eq('job_id', job.id);

                        const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];

                        // Calculate posted time
                        const postedDate = new Date(job.posted_at);
                        const now = new Date();
                        const diffMs = now.getTime() - postedDate.getTime();
                        const diffMins = Math.floor(diffMs / 60000);
                        let postedTime = 'Just now';
                        if (diffMins >= 60) {
                            const hours = Math.floor(diffMins / 60);
                            postedTime = `${hours}h ago`;
                            if (hours >= 24) {
                                const days = Math.floor(hours / 24);
                                postedTime = `${days}d ago`;
                            }
                        } else if (diffMins > 0) {
                            postedTime = `${diffMins}m ago`;
                        }

                        // Format salary display
                        let salaryDisplay = 'Competitive';
                        if (job.salary) {
                            salaryDisplay = job.salary;
                        } else if (job.salary_min && job.salary_max) {
                            const currency = job.salary_currency || '$';
                            salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
                        }

                        const typeMap: Record<string, 'contract' | 'full-time' | 'part-time' | 'one-time-gig' | 'freelance'> = {
                            'contract': 'contract',
                            'full-time': 'full-time',
                            'part-time': 'part-time',
                            'one-time-gig': 'one-time-gig',
                            'freelance': 'freelance',
                        };

                        const expMap: Record<string, 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined> = {
                            'entry': 'entry',
                            'mid': 'mid',
                            'senior': 'senior',
                            'lead': 'lead',
                            'director': 'director',
                        };

                        // ✅ FIX: Convert null to undefined for experienceLevel
                        const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

                        return {
                            id: job.id,
                            title: job.title,
                            slug: job.slug,
                            company: job.companies?.name || 'Unknown Company',
                            companyLogo: job.companies?.logo_url || '',
                            companyId: job.companies?.id,
                            location: job.location || 'Remote',
                            salary: salaryDisplay,
                            salaryMin: job.salary_min || 0,
                            salaryMax: job.salary_max || 0,
                            salaryCurrency: job.salary_currency || 'USD',
                            salaryType: job.salary_type || 'hourly',
                            postedAt: job.posted_at,
                            postedTime: postedTime,
                            type: typeMap[job.employment_type] || 'contract',
                            category: categories,
                            isFeatured: job.is_featured || false,
                            isRemote: job.is_remote || false,
                            isUrgent: job.is_urgent || false,
                            experienceLevel: experienceLevel,
                            views: job.views || 0,
                            applicationCount: job.applications_count || 0,
                        };
                    })
                );

                setJobs(jobsWithCategories);

            } catch (error: any) {
                console.error('Error fetching category jobs:', error);
                addError('Failed to load category jobs');
            } finally {
                setIsLoading(false);
            }
        };

        if (slug) {
            fetchCategoryJobs();
        }
    }, [slug, supabase, addError]);

    // Check saved jobs
    useEffect(() => {
        if (!user || jobs.length === 0) return;

        const checkSaved = async () => {
            const jobIds = jobs.map(j => j.id);
            const { data } = await supabase
                .from('saved_jobs')
                .select('job_id')
                .eq('user_id', user.id)
                .in('job_id', jobIds);

            const savedSet = new Set(data?.map(item => item.job_id) || []);
            setSavedJobs(savedSet);
        };

        checkSaved();
    }, [user, jobs, supabase]);

    const toggleSaveJob = (jobId: string) => {
        setSavedJobs(prev => {
            const next = new Set(prev);
            if (next.has(jobId)) next.delete(jobId);
            else next.add(jobId);
            return next;
        });
    };

    // Filter & Sort Pipeline
    const filteredAndSortedJobs = useMemo(() => {
        return jobs
            .filter(job => {
                if (searchQuery) {
                    const query = searchQuery.toLowerCase();
                    const matchesSearch =
                        job.title.toLowerCase().includes(query) ||
                        job.company.toLowerCase().includes(query);
                    if (!matchesSearch) return false;
                }

                if (selectedTypes.length > 0 && !selectedTypes.includes(job.type)) {
                    return false;
                }

                if (selectedExperience.length > 0 && (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel))) {
                    return false;
                }

                return true;
            })
            .sort((a, b) => {
                switch (sortBy) {
                    case 'newest':
                        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
                    case 'salary-high':
                        return (b.salaryMax || 0) - (a.salaryMax || 0);
                    case 'salary-low':
                        return (a.salaryMin || 0) - (b.salaryMin || 0);
                    case 'popular':
                        return (b.views || 0) - (a.views || 0);
                    default:
                        return 0;
                }
            });
    }, [jobs, searchQuery, selectedTypes, selectedExperience, sortBy]);

    const toggleFilter = (type: 'types' | 'experience', value: string) => {
        if (type === 'types') {
            setSelectedTypes(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
        } else {
            setSelectedExperience(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
        }
    };

    const clearFilters = () => {
        setSelectedTypes([]);
        setSelectedExperience([]);
        setSearchQuery('');
    };

    const totalFilters = selectedTypes.length + selectedExperience.length;

    const jobTypes = [
        { value: 'contract', label: 'Contract' },
        { value: 'full-time', label: 'Full-Time' },
        { value: 'one-time-gig', label: 'One-Time Gig' },
        { value: 'part-time', label: 'Part-Time' },
        { value: 'freelance', label: 'Freelance' },
    ];

    const experienceLevels = [
        { value: 'entry', label: 'Entry Level' },
        { value: 'mid', label: 'Mid Level' },
        { value: 'senior', label: 'Senior Level' },
        { value: 'lead', label: 'Lead' },
        { value: 'director', label: 'Director' },
    ];

    const sortOptions = [
        { value: 'newest', label: 'Newest First' },
        { value: 'salary-high', label: 'Salary: High to Low' },
        { value: 'salary-low', label: 'Salary: Low to High' },
        { value: 'popular', label: 'Most Popular' },
    ];

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-transparent border-b">
                    <div className="container mx-auto px-4 py-10 md:py-14">
                        <div className="max-w-4xl">
                            <Skeleton className="h-10 w-48 mb-6" />
                            <div className="flex items-start md:items-center gap-4">
                                <Skeleton className="h-14 w-14 rounded-2xl" />
                                <div className="space-y-2">
                                    <Skeleton className="h-8 w-48" />
                                    <Skeleton className="h-4 w-96" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="container mx-auto px-4 py-8">
                    <div className="flex items-center justify-between mb-4">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-64 rounded-2xl" />
                        ))}
                    </div>
                </section>
            </div>
        );
    }

    // No jobs found
    if (jobs.length === 0) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-transparent border-b">
                    <div className="container mx-auto px-4 py-10 md:py-14">
                        <div className="max-w-4xl">
                            <Link
                                href="/jobs"
                                className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors mb-6 group"
                            >
                                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
                                Back to All Opportunities
                            </Link>

                            <div className="flex items-start md:items-center gap-4">
                                <div className="p-3.5 rounded-2xl bg-background border shadow-sm ring-1 ring-border/50">
                                    {CATEGORY_INFO[slug]?.icon || <Hash className="h-6 w-6 text-primary" />}
                                </div>
                                <div className="space-y-1">
                                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                        {getCategoryDisplayName(slug)} Jobs
                                    </h1>
                                    <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                        No active positions available in this category at the moment.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="container mx-auto px-4 py-12">
                    <div className="text-center py-16 px-4 border border-dashed rounded-2xl bg-muted/10">
                        <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                            <Briefcase className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-semibold mb-1">No roles available</h3>
                        <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-6">
                            There are currently no active opportunities in <span className="font-medium">{getCategoryDisplayName(slug)}</span>.
                        </p>
                        <Link href="/jobs">
                            <Button size="sm" className="gap-2 text-xs">
                                Browse All Jobs
                            </Button>
                        </Link>
                    </div>
                </section>
            </div>
        );
    }

    const displayName = categoryName || getCategoryDisplayName(slug);
    const info = categoryInfo || CATEGORY_INFO[slug];

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Dynamic Ambient Header */}
            <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-primary/[0.02] to-transparent border-b">
                <div className="container mx-auto px-4 py-10 md:py-14">
                    <div className="max-w-4xl">
                        {/* Breadcrumb back navigation */}
                        <Link
                            href="/jobs"
                            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors mb-6 group"
                        >
                            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
                            Back to All Opportunities
                        </Link>

                        <div className="flex items-start md:items-center gap-4">
                            <div className="p-3.5 rounded-2xl bg-background border shadow-sm ring-1 ring-border/50">
                                {info?.icon || <Hash className="h-6 w-6 text-primary" />}
                            </div>
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                        {displayName} Jobs
                                    </h1>
                                    <Badge variant="secondary" className="px-2.5 py-0.5 font-semibold text-xs rounded-full">
                                        {jobs.length} {jobs.length === 1 ? 'position' : 'positions'}
                                    </Badge>
                                </div>
                                <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                    {info?.description || `Explore vetted remote AI training, evaluation, and domain expert roles in ${displayName}.`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sticky Filter & Search Control Bar */}
            <section className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                        {/* Search Input */}
                        <div className="relative w-full sm:max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder={`Search ${displayName} roles or companies...`}
                                value={searchQuery}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                                className="pl-9 pr-8 h-9 text-sm bg-muted/30 focus:bg-background transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Desktop & Mobile Actions */}
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            {/* Desktop Filter Toggle */}
                            <Button
                                variant={filterOpen || totalFilters > 0 ? "secondary" : "outline"}
                                size="sm"
                                onClick={() => setFilterOpen(!filterOpen)}
                                className="hidden md:flex gap-2 h-9 text-xs"
                            >
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                Filter
                                {totalFilters > 0 && (
                                    <Badge variant="default" className="h-4 px-1.5 text-[10px]">
                                        {totalFilters}
                                    </Badge>
                                )}
                                <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', filterOpen && 'rotate-180')} />
                            </Button>

                            {/* Mobile Filter Drawer Button */}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsMobileFilterOpen(true)}
                                className="md:hidden gap-2 flex-1 sm:flex-initial h-9 text-xs"
                            >
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                Filter
                                {totalFilters > 0 && (
                                    <Badge variant="default" className="h-4 px-1.5 text-[10px]">
                                        {totalFilters}
                                    </Badge>
                                )}
                            </Button>

                            {/* Grid / List Switcher */}
                            <div className="flex items-center p-0.5 bg-muted rounded-md border text-muted-foreground">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'p-1.5 rounded-sm transition-all',
                                        viewMode === 'grid' ? 'bg-background text-foreground shadow-xs' : 'hover:text-foreground'
                                    )}
                                    title="Grid view"
                                >
                                    <Grid3x3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'p-1.5 rounded-sm transition-all',
                                        viewMode === 'list' ? 'bg-background text-foreground shadow-xs' : 'hover:text-foreground'
                                    )}
                                    title="List view"
                                >
                                    <List className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            {/* Sort Dropdown */}
                            <select
                                value={sortBy}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value)}
                                className="h-9 bg-background border rounded-md px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                            >
                                {sortOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Desktop Collapsible Filter Panel */}
                    {filterOpen && (
                        <div className="mt-3 p-4 bg-muted/20 border rounded-xl animate-in slide-in-from-top-1 duration-150">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                                        Employment Type
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {jobTypes.map(type => (
                                            <button
                                                key={type.value}
                                                onClick={() => toggleFilter('types', type.value)}
                                                className={cn(
                                                    'px-3 py-1 rounded-full text-xs font-medium border transition-all',
                                                    selectedTypes.includes(type.value)
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                                        : 'bg-background hover:bg-muted text-muted-foreground border-border'
                                                )}
                                            >
                                                {type.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                                        Experience Level
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {experienceLevels.map(level => (
                                            <button
                                                key={level.value}
                                                onClick={() => toggleFilter('experience', level.value)}
                                                className={cn(
                                                    'px-3 py-1 rounded-full text-xs font-medium border transition-all',
                                                    selectedExperience.includes(level.value)
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                                        : 'bg-background hover:bg-muted text-muted-foreground border-border'
                                                )}
                                            >
                                                {level.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {totalFilters > 0 && (
                                <div className="flex justify-end mt-3 pt-3 border-t">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearFilters}
                                        className="h-7 text-xs text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-3 w-3 mr-1" />
                                        Reset all filters
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Main Content Area */}
            <section className="container mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-4">
                    <p className="text-xs text-muted-foreground">
                        Showing <span className="font-semibold text-foreground">{filteredAndSortedJobs.length}</span> opportunities
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Updated live</span>
                    </div>
                </div>

                {/* Job Listings Grid / List */}
                {filteredAndSortedJobs.length > 0 ? (
                    <div className={cn(
                        'grid gap-4',
                        viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                    )}>
                        {filteredAndSortedJobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={{
                                    ...job,
                                    saved: savedJobs.has(job.id)
                                }}
                                viewMode={viewMode}
                                onSave={() => toggleSaveJob(job.id)}
                            />
                        ))}
                    </div>
                ) : (
                    /* Empty Search Result State */
                    <div className="text-center py-16 px-4 border border-dashed rounded-2xl bg-muted/10">
                        <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                            <Briefcase className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-semibold mb-1">No matching roles found</h3>
                        <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-6">
                            We couldn't find any opportunities in <span className="font-medium">{displayName}</span> matching your active search or filter criteria.
                        </p>
                        {(searchQuery || totalFilters > 0) && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                                className="gap-2 text-xs"
                            >
                                <X className="h-3.5 w-3.5" />
                                Clear Active Filters
                            </Button>
                        )}
                    </div>
                )}
            </section>

            {/* Mobile Drawer Overlay */}
            {isMobileFilterOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end flex-col">
                    <div className="bg-background rounded-t-2xl border-t p-5 space-y-5 max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="font-semibold text-sm">Filter Opportunities</h3>
                            <button onClick={() => setIsMobileFilterOpen(false)} className="text-muted-foreground hover:text-foreground">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Job Type</span>
                                <div className="flex flex-wrap gap-2">
                                    {jobTypes.map(type => (
                                        <button
                                            key={type.value}
                                            onClick={() => toggleFilter('types', type.value)}
                                            className={cn(
                                                'px-3 py-1.5 rounded-full text-xs font-medium border',
                                                selectedTypes.includes(type.value)
                                                    ? 'bg-primary text-primary-foreground border-primary'
                                                    : 'bg-background text-muted-foreground border-border'
                                            )}
                                        >
                                            {type.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Experience</span>
                                <div className="flex flex-wrap gap-2">
                                    {experienceLevels.map(level => (
                                        <button
                                            key={level.value}
                                            onClick={() => toggleFilter('experience', level.value)}
                                            className={cn(
                                                'px-3 py-1.5 rounded-full text-xs font-medium border',
                                                selectedExperience.includes(level.value)
                                                    ? 'bg-primary text-primary-foreground border-primary'
                                                    : 'bg-background text-muted-foreground border-border'
                                            )}
                                        >
                                            {level.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t">
                            <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1 text-xs">
                                Reset
                            </Button>
                            <Button size="sm" onClick={() => setIsMobileFilterOpen(false)} className="flex-1 text-xs">
                                Apply Filters
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}