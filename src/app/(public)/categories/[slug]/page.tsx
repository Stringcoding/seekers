'use client';

import { useState, useMemo } from 'react';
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
    Heart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';

// Interface definitions
export interface Job {
    id: string;
    title: string;
    slug: string;
    company: string;
    companyLogo: string;
    location: string;
    salary: string;
    salaryMin: number;
    salaryMax: number;
    salaryCurrency: string;
    salaryType: 'hourly' | 'yearly' | 'per-project';
    postedAt: string;
    postedTime: string;
    type: 'contract' | 'full-time' | 'part-time' | 'one-time-gig' | 'freelance';
    category: string[];
    isFeatured: boolean;
    isRemote: boolean;
    isUrgent: boolean;
    experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
    views: number;
    applicationCount: number;
}

// Mock job data with static dates to prevent SSR hydration mismatches
const ALL_JOBS: Job[] = [
    {
        id: '1',
        title: 'AI Training Specialist - Contract',
        slug: 'ai-training-specialist-contract',
        company: 'Mercor',
        companyLogo: '',
        location: 'Remote',
        salary: '$45-65/hr',
        salaryMin: 45,
        salaryMax: 65,
        salaryCurrency: 'USD',
        salaryType: 'hourly',
        postedAt: '2026-07-25T02:00:00.000Z',
        postedTime: '2h ago',
        type: 'contract',
        category: ['AI Training', 'Writing'],
        isFeatured: true,
        isRemote: true,
        isUrgent: true,
        experienceLevel: 'mid',
        views: 234,
        applicationCount: 45,
    },
    {
        id: '2',
        title: 'Prompt Engineer - Full-Time',
        slug: 'prompt-engineer-full-time',
        company: 'Turing',
        companyLogo: '',
        location: 'Remote',
        salary: '$120-150k/yr',
        salaryMin: 120000,
        salaryMax: 150000,
        salaryCurrency: 'USD',
        salaryType: 'yearly',
        postedAt: '2026-07-24T23:00:00.000Z',
        postedTime: '5h ago',
        type: 'full-time',
        category: ['Prompt Engineering', 'AI Training'],
        isFeatured: true,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'senior',
        views: 312,
        applicationCount: 67,
    },
    {
        id: '3',
        title: 'Data Annotation Specialist - Part-Time',
        slug: 'data-annotation-specialist-part-time',
        company: 'Scale AI',
        companyLogo: '',
        location: 'Remote',
        salary: '$25-35/hr',
        salaryMin: 25,
        salaryMax: 35,
        salaryCurrency: 'USD',
        salaryType: 'hourly',
        postedAt: '2026-07-24T20:00:00.000Z',
        postedTime: '8h ago',
        type: 'part-time',
        category: ['Data Annotation', 'AI Training'],
        isFeatured: false,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'entry',
        views: 145,
        applicationCount: 34,
    },
    {
        id: '4',
        title: 'Machine Learning Engineer - Full-Time',
        slug: 'machine-learning-engineer-full-time',
        company: 'Outlier',
        companyLogo: '',
        location: 'Remote',
        salary: '$130-170k/yr',
        salaryMin: 130000,
        salaryMax: 170000,
        salaryCurrency: 'USD',
        salaryType: 'yearly',
        postedAt: '2026-07-24T16:00:00.000Z',
        postedTime: '12h ago',
        type: 'full-time',
        category: ['Machine Learning', 'STEM'],
        isFeatured: true,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'senior',
        views: 423,
        applicationCount: 89,
    },
    {
        id: '5',
        title: 'Bilingual Writer - Spanish (Spain)',
        slug: 'bilingual-writer-spanish',
        company: 'Mercor',
        companyLogo: '',
        location: 'Remote',
        salary: '$35-45/hr',
        salaryMin: 35,
        salaryMax: 45,
        salaryCurrency: 'USD',
        salaryType: 'hourly',
        postedAt: '2026-07-24T10:00:00.000Z',
        postedTime: '18h ago',
        type: 'contract',
        category: ['Writing', 'Languages'],
        isFeatured: false,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'mid',
        views: 178,
        applicationCount: 41,
    },
    {
        id: '6',
        title: 'Software Engineering - Research & Evaluation',
        slug: 'software-engineering-research-evaluation',
        company: 'Terac',
        companyLogo: '',
        location: 'Remote',
        salary: '~$350 per project',
        salaryMin: 300,
        salaryMax: 400,
        salaryCurrency: 'USD',
        salaryType: 'per-project',
        postedAt: '2026-07-25T03:00:00.000Z',
        postedTime: '1h ago',
        type: 'one-time-gig',
        category: ['Software Engineering', 'AI Training'],
        isFeatured: true,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'mid',
        views: 156,
        applicationCount: 23,
    },
    {
        id: '7',
        title: 'Mathematics AI Model Trainer',
        slug: 'mathematics-ai-model-trainer',
        company: 'Outlier',
        companyLogo: '',
        location: 'Remote',
        salary: '$40-60/hr',
        salaryMin: 40,
        salaryMax: 60,
        salaryCurrency: 'USD',
        salaryType: 'hourly',
        postedAt: '2026-07-23T04:00:00.000Z',
        postedTime: '2d ago',
        type: 'contract',
        category: ['Mathematics', 'STEM'],
        isFeatured: false,
        isRemote: true,
        isUrgent: false,
        experienceLevel: 'mid',
        views: 78,
        applicationCount: 11,
    }
];

// Category information catalog
const CATEGORY_INFO: Record<string, { icon: React.ReactNode; description: string }> = {
    'writing': {
        icon: <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'AI content writing, technical copywriting, and prompt drafting roles.'
    },
    'languages': {
        icon: <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Multilingual AI model training, localization, and language evaluation.'
    },
    'stem': {
        icon: <Rocket className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
        description: 'Science, Technology, Engineering, and Math research and AI training.'
    },
    'programming': {
        icon: <Code className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        description: 'Software development, code review, and algorithmic training for LLMs.'
    },
    'data-annotation': {
        icon: <Hash className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
        description: 'Data labeling, reinforcement learning (RLHF), and quality auditing.'
    },
    'prompt-engineering': {
        icon: <PenTool className="h-6 w-6 text-pink-600 dark:text-pink-400" />,
        description: 'Crafting complex system prompts, evaluation benchmarks, and workflows.'
    },
    'cybersecurity': {
        icon: <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />,
        description: 'Red-teaming, security analysis, and vulnerability testing for AI systems.'
    },
    'healthcare': {
        icon: <Heart className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
        description: 'Medical AI evaluation, clinical dataset labeling, and health research.'
    },
    'finance': {
        icon: <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />,
        description: 'Financial modeling, quantitative analysis, and economics AI evaluation.'
    },
    'legal': {
        icon: <Award className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'Legal compliance research, contract analysis, and legal AI training.'
    },
    'mathematics': {
        icon: <Calculator className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Advanced math reasoning, step-by-step problem evaluation, and proofing.'
    },
    'physics': {
        icon: <Rocket className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
        description: 'Theoretical physics computational modeling and scientific reasoning.'
    },
    'chemistry': {
        icon: <FlaskConical className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
        description: 'Molecular modeling, chemical synthesis validation, and research.'
    },
    'ai-safety': {
        icon: <Shield className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
        description: 'AI alignment, ethical safety frameworks, and risk evaluation.'
    },
    'machine-learning': {
        icon: <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
        description: 'Core ML engineering, fine-tuning, model architecture, and infrastructure.'
    },
    'software-engineering': {
        icon: <Code className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
        description: 'Building tools, evaluation pipelines, and integrations for AI models.'
    },
    'business': {
        icon: <Briefcase className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
        description: 'Strategic consulting, market analysis, and enterprise AI workflows.'
    },
};

const getCategoryDisplayName = (slug: string) => {
    const names: Record<string, string> = {
        'writing': 'Writing',
        'languages': 'Languages',
        'stem': 'STEM',
        'programming': 'Programming',
        'data-annotation': 'Data Annotation',
        'prompt-engineering': 'Prompt Engineering',
        'cybersecurity': 'Cybersecurity',
        'healthcare': 'Healthcare',
        'finance': 'Finance',
        'legal': 'Legal',
        'mathematics': 'Mathematics',
        'physics': 'Physics',
        'chemistry': 'Chemistry',
        'ai-safety': 'AI Safety',
        'machine-learning': 'Machine Learning',
        'software-engineering': 'Software Engineering',
        'business': 'Business',
    };
    return names[slug] || slug.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export default function CategoryPage() {
    const params = useParams();
    const router = useRouter();
    const slug = (params?.slug as string) || '';

    const categoryName = getCategoryDisplayName(slug);
    const categoryInfo = CATEGORY_INFO[slug];

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [sortBy, setSortBy] = useState('newest');
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

    // Filter jobs by current category slug
    const categoryJobs = useMemo(() => {
        return ALL_JOBS.filter(job =>
            job.category.some(cat => cat.toLowerCase().replace(/\s+/g, '-') === slug)
        );
    }, [slug]);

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
        return categoryJobs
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
    }, [categoryJobs, searchQuery, selectedTypes, selectedExperience, sortBy]);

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
                                {categoryInfo?.icon || <Hash className="h-6 w-6 text-primary" />}
                            </div>
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                        {categoryName} Jobs
                                    </h1>
                                    <Badge variant="secondary" className="px-2.5 py-0.5 font-semibold text-xs rounded-full">
                                        {categoryJobs.length} {categoryJobs.length === 1 ? 'position' : 'positions'}
                                    </Badge>
                                </div>
                                <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                    {categoryInfo?.description || `Explore vetted remote AI training, evaluation, and domain expert roles in ${categoryName}.`}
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
                                placeholder={`Search ${categoryName} roles or companies...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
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
                                onChange={(e) => setSortBy(e.target.value)}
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
                            We couldn't find any opportunities in <span className="font-medium">{categoryName}</span> matching your active search or filter criteria.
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