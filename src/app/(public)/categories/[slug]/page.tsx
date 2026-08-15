'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
    Loader2,
    Star,
    Flame,
    Bell,
    Share2,
    Copy,
    Check,
    ExternalLink,
    Gift,
    Building2,
    MapPin,
    Filter,
    RefreshCw,
    TrendingUp,
    Users,
    CheckCircle2,
    BadgeCheck,
    Sparkles,
    Mail,
    ArrowRight,
    ChevronRight,
    Bookmark,
    BookmarkCheck,
} from 'lucide-react';
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ErrorBoundary } from '@/components/shared/error-boundary';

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
    companyVerified?: boolean;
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
    categoryArray: string[];
    isFeatured: boolean;
    isRemote: boolean;
    isUrgent: boolean;
    experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined;
    views: number;
    applicationCount: number;
    countries?: string[];
    requiredSkills?: string[];
    referralUrl?: string | null;
    applicationUrl?: string | null;
    expiresAt?: string | null;
    estimatedApplicationTime?: number | null;
    isAvailableInCountry?: boolean;
    saved?: boolean;
}

interface CategoryInfo {
    icon: React.ReactNode;
    description: string;
    name: string;
    count?: number;
}

interface CategoryStats {
    totalJobs: number;
    featuredJobs: number;
    urgentJobs: number;
    remoteJobs: number;
    companies: number;
    avgSalary: number;
}

// =============================================
// CONSTANTS & HELPERS
// =============================================

// ✅ KEPT as fallback only - for categories not in database
const FALLBACK_CATEGORY_INFO: Record<string, CategoryInfo> = {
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
    return FALLBACK_CATEGORY_INFO[slug]?.name || slug.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const SALARY_TYPE_LABELS: Record<string, string> = {
    hourly: '/hr',
    yearly: '/yr',
    monthly: '/mo',
    'per-project': '/project',
    'per-task': '/task',
};

const getSalaryTypeLabel = (type?: string | null): string => {
    if (!type) return '';
    return SALARY_TYPE_LABELS[type] || '';
};

const formatSalaryDisplay = (min: number | null, max: number | null, currency: string, salaryType?: string | null): string => {
    let display = 'Competitive';
    if (min && max) {
        display = `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}`;
    } else if (min) {
        display = `${currency}${min.toLocaleString()}+`;
    } else if (max) {
        display = `Up to ${currency}${max.toLocaleString()}`;
    }
    
    const suffix = getSalaryTypeLabel(salaryType);
    return suffix ? `${display} ${suffix}` : display;
};

// =============================================
// CATEGORY CONTENT COMPONENT
// =============================================

function CategoryContent() {
    const params = useParams();
    const router = useRouter();
    const { addError, addSuccess, addInfo } = useToast();
    const { user } = useAuth();
    // ✅ FIXED: Use selectedCountry instead of country
    const { selectedCountry } = useCountry();
    const supabase = createClient();
    const searchInputRef = useRef<HTMLInputElement>(null);

    const slug = (params?.slug as string) || '';
    const countryCode = selectedCountry;

    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [categoryName, setCategoryName] = useState('');
    const [categoryIcon, setCategoryIcon] = useState<string | null>(null);
    const [categoryDescription, setCategoryDescription] = useState<string | null>(null);
    const [categoryInfo, setCategoryInfo] = useState<CategoryInfo | null>(null);
    const [categoryStats, setCategoryStats] = useState<CategoryStats | null>(null);
    const [relatedCategories, setRelatedCategories] = useState<any[]>([]);

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [sortBy, setSortBy] = useState('newest');
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
    const [isSaving, setIsSaving] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewJob, setPreviewJob] = useState<Job | null>(null);
    const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
    const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
    const [selectedSalaryRange, setSelectedSalaryRange] = useState<[number, number]>([0, 250000]);
    const [isRemoteOnly, setIsRemoteOnly] = useState(false);
    const [isUrgentOnly, setIsUrgentOnly] = useState(false);
    const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);

    // Refs
    const fetchedRef = useRef(false);

    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            if (e.key === 'Escape' && searchQuery) {
                setSearchQuery('');
                searchInputRef.current?.blur();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [searchQuery]);

    // ============================================
    // FETCH CATEGORY JOBS - ✅ FIXED: Uses database data
    // ============================================

    const fetchCategoryJobs = useCallback(async () => {
        setIsLoading(true);
        setIsRefreshing(false);

        try {
            // ✅ Get category from database
            const { data: categoryData, error: categoryError } = await supabase
                .from('categories')
                .select('id, name, icon, description')
                .eq('slug', slug)
                .eq('is_active', true)
                .single();

            if (categoryError) throw categoryError;

            setCategoryName(categoryData.name);
            setCategoryIcon(categoryData.icon);
            setCategoryDescription(categoryData.description);

            // ✅ Use database icon and description instead of hardcoded
            const fallbackInfo = FALLBACK_CATEGORY_INFO[slug];
            
            setCategoryInfo({
                icon: categoryData.icon ? (
                    <span className="text-3xl">{categoryData.icon}</span>
                ) : (
                    fallbackInfo?.icon || <Hash className="h-6 w-6 text-primary" />
                ),
                description: categoryData.description || fallbackInfo?.description || `Explore ${categoryData.name} opportunities.`,
                name: categoryData.name,
            });

            // ✅ Get job IDs from job_categories table
            const { data: jobCategoryData, error: jobCategoryError } = await supabase
                .from('job_categories')
                .select('job_id')
                .eq('category_id', categoryData.id);

            if (jobCategoryError) throw jobCategoryError;

            const jobIds = jobCategoryData?.map(item => item.job_id) || [];

            if (jobIds.length === 0) {
                setJobs([]);
                setCategoryStats(null);
                setIsLoading(false);
                return;
            }

            // ✅ Fetch jobs with all required fields
            const { data: jobsData, error: jobsError } = await supabase
                .from('jobs')
                .select(`
                    id,
                    title,
                    slug,
                    location,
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
                    views_count,
                    applications_count,
                    required_skills,
                    countries,
                    referral_url,
                    application_url,
                    expires_at,
                    estimated_application_time,
                    category,
                    status,
                    companies (
                        id,
                        name,
                        slug,
                        logo_url,
                        is_verified
                    )
                `)
                .in('id', jobIds)
                .eq('is_active', true)
                .eq('status', 'published')
                .is('deleted_at', null)
                .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

            if (jobsError) throw jobsError;

            const jobsWithCategories = await Promise.all(
                (jobsData || []).map(async (job: any) => {
                    const { data: catData } = await supabase
                        .from('job_categories')
                        .select(`
                            categories (
                                name
                            )
                        `)
                        .eq('job_id', job.id)
                        .eq('categories.is_active', true);

                    const categories = catData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];
                    const categoryArray = job.category || [];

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

                    const salaryDisplay = formatSalaryDisplay(
                        job.salary_min,
                        job.salary_max,
                        job.salary_currency || '$',
                        job.salary_type
                    );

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

                    const experienceLevel = job.experience_level ? expMap[job.experience_level] : undefined;

                    const isAvailableInCountry = countryCode ? 
                        (job.countries || []).some((c: string) => 
                            c.toLowerCase() === countryCode.toLowerCase() ||
                            c.toLowerCase().includes(countryCode.toLowerCase())
                        ) || false : false;

                    return {
                        id: job.id,
                        title: job.title,
                        slug: job.slug,
                        company: job.companies?.name || 'Unknown Company',
                        companyLogo: job.companies?.logo_url || '',
                        companyId: job.companies?.id,
                        companyVerified: job.companies?.is_verified || false,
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
                        categoryArray: categoryArray,
                        isFeatured: job.is_featured || false,
                        isRemote: job.is_remote || false,
                        isUrgent: job.is_urgent || false,
                        experienceLevel: experienceLevel,
                        views: job.views_count || 0,
                        applicationCount: job.applications_count || 0,
                        countries: job.countries || [],
                        requiredSkills: job.required_skills || [],
                        referralUrl: job.referral_url,
                        applicationUrl: job.application_url,
                        expiresAt: job.expires_at,
                        estimatedApplicationTime: job.estimated_application_time,
                        isAvailableInCountry: isAvailableInCountry,
                    };
                })
            );

            setJobs(jobsWithCategories);

            const totalJobs = jobsWithCategories.length;
            const featuredJobs = jobsWithCategories.filter(j => j.isFeatured).length;
            const urgentJobs = jobsWithCategories.filter(j => j.isUrgent).length;
            const remoteJobs = jobsWithCategories.filter(j => j.isRemote).length;
            const companies = new Set(jobsWithCategories.map(j => j.companyId)).size;
            const salaries = jobsWithCategories.map(j => j.salaryMax).filter(s => s > 0);
            const avgSalary = salaries.length > 0 
                ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) 
                : 0;

            setCategoryStats({
                totalJobs,
                featuredJobs,
                urgentJobs,
                remoteJobs,
                companies,
                avgSalary,
            });

            // ✅ Get related categories from database
            const { data: relatedCatData } = await supabase
                .from('categories')
                .select('id, name, slug, icon')
                .eq('is_active', true)
                .neq('id', categoryData.id)
                .limit(6);

            if (relatedCatData) {
                setRelatedCategories(relatedCatData);
            }

        } catch (error: any) {
            console.error('Error fetching category jobs:', error);
            addError('Failed to load category jobs');
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [slug, supabase, addError, countryCode]);

    // ✅ FIXED: Use setTimeout to break synchronous state updates
    useEffect(() => {
        if (!fetchedRef.current && slug) {
            fetchedRef.current = true;
            
            const timer = setTimeout(() => {
                fetchCategoryJobs();
            }, 0);
            
            return () => clearTimeout(timer);
        }
    }, [slug, fetchCategoryJobs]);

    // ============================================
    // CHECK SAVED JOBS
    // ============================================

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

    // ============================================
    // TOGGLE SAVE JOB
    // ============================================

    const toggleSaveJob = async (jobId: string) => {
        if (!user) {
            addError('Please sign in to save jobs');
            router.push('/sign-in');
            return;
        }

        const isSaved = savedJobs.has(jobId);
        setIsSaving(true);

        try {
            if (isSaved) {
                const { error } = await supabase
                    .from('saved_jobs')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('job_id', jobId);

                if (error) throw error;

                setSavedJobs(prev => {
                    const next = new Set(prev);
                    next.delete(jobId);
                    return next;
                });
                addSuccess('Job removed from saved list');
            } else {
                const { error } = await supabase
                    .from('saved_jobs')
                    .insert({
                        user_id: user.id,
                        job_id: jobId,
                    });

                if (error) throw error;

                setSavedJobs(prev => {
                    const next = new Set(prev);
                    next.add(jobId);
                    return next;
                });
                addSuccess('Job saved successfully');
            }
        } catch (error: any) {
            console.error('Error toggling saved job:', error);
            addError('Failed to update saved status');
        } finally {
            setIsSaving(false);
        }
    };

    // ============================================
    // HANDLE APPLY
    // ============================================

    const handleApply = async (job: Job) => {
        if (!user) {
            addError('Please sign in to apply');
            router.push('/sign-in');
            return;
        }

        try {
            await supabase.from('user_activity').insert({
                user_id: user.id,
                action_type: 'application_click',
                entity_type: 'job',
                entity_id: job.id,
                metadata: {
                    has_referral: !!job.referralUrl,
                    url: job.referralUrl || job.applicationUrl,
                    source: 'category_page',
                    category: slug,
                    timestamp: new Date().toISOString(),
                    country: countryCode,
                },
            });

            if (job.referralUrl) {
                await supabase.from('referral_clicks').insert({
                    job_id: job.id,
                    user_id: user.id,
                    country: countryCode || '',
                    user_agent: navigator.userAgent,
                    clicked_at: new Date().toISOString(),
                });
                addInfo('Applying via referral link - supports this platform');
            }

            const targetUrl = job.referralUrl || job.applicationUrl;
            if (targetUrl) {
                window.open(targetUrl, '_blank', 'noopener,noreferrer');
                addSuccess(`Opening application for ${job.title}`);
            } else {
                addError('No application URL available');
            }
        } catch (error) {
            console.error('Error applying to job:', error);
            addError('Failed to open application');
        }
    };

    // ============================================
    // HANDLE SHARE
    // ============================================

    const handleShare = () => {
        const url = window.location.href;
        const title = `${categoryName || getCategoryDisplayName(slug)} Jobs - AI Seeker`;
        
        if (navigator.share) {
            navigator.share({
                title: title,
                text: `Explore ${categoryName || getCategoryDisplayName(slug)} AI training and evaluation opportunities on AI Seeker`,
                url: url,
            });
        } else {
            setIsShareDialogOpen(true);
        }
    };

    // ============================================
    // CREATE JOB ALERT
    // ============================================

    const createJobAlert = async () => {
        if (!user) {
            addError('Please sign in to create job alerts');
            router.push('/sign-in');
            return;
        }

        try {
            const { error } = await supabase
                .from('job_alerts')
                .insert({
                    user_id: user.id,
                    keywords: [categoryName || getCategoryDisplayName(slug)],
                    categories: [categoryName || getCategoryDisplayName(slug)],
                    countries: [],
                    employment_types: selectedTypes.length > 0 ? selectedTypes : [],
                    experience_levels: selectedExperience.length > 0 ? selectedExperience : [],
                    is_active: true,
                    frequency: 'daily',
                });

            if (error) throw error;

            addSuccess(`Job alert created for "${categoryName || getCategoryDisplayName(slug)}"`);
            setIsAlertDialogOpen(false);
        } catch (error: any) {
            console.error('Error creating job alert:', error);
            addError('Failed to create job alert');
        }
    };

    // ============================================
    // TRACK VIEW
    // ============================================

    const trackView = async (job: Job) => {
        try {
            await supabase.from('user_activity').insert({
                user_id: user?.id || null,
                action_type: 'view',
                entity_type: 'job',
                entity_id: job.id,
                metadata: {
                    source: 'category_page',
                    category: slug,
                    timestamp: new Date().toISOString(),
                    country: countryCode,
                },
            });
        } catch (error) {
            console.warn('Failed to track view:', error);
        }
    };

    // ============================================
    // FILTER & SORT PIPELINE
    // ============================================

    const filteredAndSortedJobs = useMemo(() => {
        return jobs
            .filter(job => {
                if (searchQuery) {
                    const query = searchQuery.toLowerCase();
                    const matchesSearch =
                        job.title.toLowerCase().includes(query) ||
                        job.company.toLowerCase().includes(query) ||
                        job.category.some(cat => cat.toLowerCase().includes(query)) ||
                        job.categoryArray.some(cat => cat.toLowerCase().includes(query)) ||
                        job.requiredSkills?.some(skill => skill.toLowerCase().includes(query));
                    if (!matchesSearch) return false;
                }

                if (isRemoteOnly && !job.isRemote) return false;
                if (isUrgentOnly && !job.isUrgent) return false;
                if (isFeaturedOnly && !job.isFeatured) return false;

                if (selectedTypes.length > 0 && !selectedTypes.includes(job.type)) {
                    return false;
                }

                if (selectedExperience.length > 0 && (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel))) {
                    return false;
                }

                if (job.salaryMax && (job.salaryMax < selectedSalaryRange[0] || job.salaryMax > selectedSalaryRange[1])) {
                    return false;
                }

                return true;
            })
            .sort((a, b) => {
                if (countryCode) {
                    const aAvailable = a.isAvailableInCountry || false;
                    const bAvailable = b.isAvailableInCountry || false;
                    if (aAvailable && !bAvailable) return -1;
                    if (!aAvailable && bAvailable) return 1;
                }

                switch (sortBy) {
                    case 'newest':
                        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
                    case 'salary-high':
                        return (b.salaryMax || 0) - (a.salaryMax || 0);
                    case 'salary-low':
                        return (a.salaryMin || 0) - (b.salaryMin || 0);
                    case 'popular':
                        return (b.views || 0) - (a.views || 0);
                    case 'featured':
                        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
                    case 'urgent':
                        return (b.isUrgent ? 1 : 0) - (a.isUrgent ? 1 : 0);
                    default:
                        return 0;
                }
            });
    }, [jobs, searchQuery, isRemoteOnly, isUrgentOnly, isFeaturedOnly, selectedTypes, selectedExperience, selectedSalaryRange, sortBy, countryCode]);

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
        setIsRemoteOnly(false);
        setIsUrgentOnly(false);
        setIsFeaturedOnly(false);
        setSelectedSalaryRange([0, 250000]);
    };

    const totalFilters = selectedTypes.length + selectedExperience.length + (isRemoteOnly ? 1 : 0) + (isUrgentOnly ? 1 : 0) + (isFeaturedOnly ? 1 : 0);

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
        { value: 'featured', label: 'Featured First' },
        { value: 'urgent', label: 'Urgent First' },
    ];

    const transformJobForCard = (job: Job) => {
        return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            company: job.company,
            companyLogo: job.companyLogo || undefined,
            companySlug: job.companyId,
            companyVerified: job.companyVerified,
            location: job.location || 'Remote',
            salary: job.salary,
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            salaryCurrency: job.salaryCurrency,
            salaryType: job.salaryType as 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task',
            postedAt: job.postedAt,
            postedTime: job.postedTime,
            type: job.type,
            category: job.category,
            isFeatured: job.isFeatured,
            isRemote: job.isRemote,
            isUrgent: job.isUrgent,
            experienceLevel: job.experienceLevel,
            views: job.views,
            applicationCount: job.applicationCount,
            requiredSkills: job.requiredSkills,
            countries: job.countries,
            referralUrl: job.referralUrl,
            applicationUrl: job.applicationUrl,
            saved: savedJobs.has(job.id),
            expiresAt: job.expiresAt,
            estimatedApplicationTime: job.estimatedApplicationTime,
            isAvailableInCountry: job.isAvailableInCountry,
        };
    };

    // ============================================
    // LOADING STATE
    // ============================================

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
                <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent border-b border-border/40 backdrop-blur-xl">
                    <div className="container mx-auto px-4 py-12 md:py-16">
                        <div className="max-w-4xl space-y-6">
                            <Skeleton className="h-6 w-40 rounded-full animate-pulse" />
                            <div className="flex items-start md:items-center gap-5">
                                <Skeleton className="h-16 w-16 rounded-2xl animate-pulse shadow-sm" />
                                <div className="space-y-3 flex-1">
                                    <Skeleton className="h-9 w-64 rounded-lg animate-pulse" />
                                    <Skeleton className="h-5 w-full max-w-xl rounded-md animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="container mx-auto px-4 py-10 max-w-6xl">
                    <div className="flex items-center justify-between mb-6">
                        <Skeleton className="h-5 w-36 rounded-md animate-pulse" />
                        <Skeleton className="h-5 w-28 rounded-md animate-pulse" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-72 rounded-2xl animate-pulse shadow-xs" />
                        ))}
                    </div>
                </section>
            </div>
        );
    }

    // ============================================
    // EMPTY STATE (NO JOBS)
    // ============================================

    if (jobs.length === 0) {
        return (
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
                <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent border-b border-border/40 backdrop-blur-xl">
                    <div className="container mx-auto px-4 py-12 md:py-16">
                        <div className="max-w-4xl">
                            <Link
                                href="/jobs"
                                className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-all duration-200 mb-6 group py-1.5 px-3 rounded-full bg-muted/50 border border-border/40 w-fit"
                            >
                                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
                                Back to All Opportunities
                            </Link>

                            <div className="flex items-start md:items-center gap-5">
                                <div className="p-4 rounded-2xl bg-card/80 border border-border/60 shadow-lg shadow-primary/5 ring-1 ring-border/50 backdrop-blur-md">
                                    {categoryIcon ? (
                                        <span className="text-3xl">{categoryIcon}</span>
                                    ) : (
                                        <Hash className="h-7 w-7 text-primary" />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                                        {categoryName || getCategoryDisplayName(slug)} Jobs
                                    </h1>
                                    <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                        {categoryDescription || `No active positions available in ${categoryName || getCategoryDisplayName(slug)} at the moment.`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="container mx-auto px-4 py-16 max-w-2xl">
                    <div className="text-center py-16 px-6 border border-border/60 rounded-3xl bg-card/40 backdrop-blur-xl shadow-xl shadow-black/[0.02]">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5 text-primary shadow-inner">
                            <Briefcase className="h-8 w-8" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">No roles available</h3>
                        <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8 leading-relaxed">
                            There are currently no active opportunities in <span className="font-semibold text-foreground">{categoryName || getCategoryDisplayName(slug)}</span>. Create a job alert to be notified when new positions drop.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Button size="sm" onClick={() => setIsAlertDialogOpen(true)} className="gap-2 text-xs font-medium w-full sm:w-auto shadow-sm">
                                <Bell className="h-4 w-4" />
                                Create Job Alert
                            </Button>
                            <Link href="/jobs" className="w-full sm:w-auto">
                                <Button variant="outline" size="sm" className="gap-2 text-xs font-medium w-full shadow-xs">
                                    Browse All Jobs
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    const displayName = categoryName || getCategoryDisplayName(slug);
    const info = categoryInfo || FALLBACK_CATEGORY_INFO[slug];

    // ============================================
    // MAIN RENDER
    // ============================================

    return (
        <TooltipProvider>
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300 selection:bg-primary/20 selection:text-primary">
                {/* Enterprise Glassmorphism Header */}
                <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/[0.03] to-transparent border-b border-border/40 backdrop-blur-2xl">
                    {/* Decorative ambient background blur */}
                    <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="container mx-auto px-4 py-10 md:py-14 relative z-10 max-w-6xl">
                        <div className="max-w-4xl">
                            {/* Breadcrumb Navigation */}
                            <Link
                                href="/jobs"
                                className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-primary transition-all duration-200 mb-6 group py-1.5 px-3 rounded-full bg-card/60 border border-border/40 shadow-xs backdrop-blur-md"
                            >
                                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
                                Back to All Opportunities
                            </Link>

                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-start md:items-center gap-5">
                                    <div className="p-4 rounded-2xl bg-card/90 border border-border/60 shadow-xl shadow-primary/5 ring-1 ring-border/50 backdrop-blur-xl shrink-0">
                                        {categoryIcon ? (
                                            <span className="text-3xl">{categoryIcon}</span>
                                        ) : (
                                            info?.icon || <Hash className="h-7 w-7 text-primary" />
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h1 className="text-2xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
                                                {displayName} Jobs
                                            </h1>
                                            <Badge variant="secondary" className="px-3 py-1 font-semibold text-xs rounded-full bg-primary/10 text-primary border border-primary/20 shadow-xs">
                                                {jobs.length} {jobs.length === 1 ? 'Position' : 'Positions'}
                                            </Badge>
                                        </div>
                                        <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
                                            {categoryDescription || info?.description || `Explore vetted remote AI training, evaluation, and domain expert roles in ${displayName}.`}
                                        </p>

                                        {/* Category Metrics Dashboard */}
                                        {categoryStats && (
                                            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 mt-4 pt-4 border-t border-border/40 text-xs">
                                                <div className="flex items-center gap-1.5 text-muted-foreground bg-card/50 px-2.5 py-1 rounded-lg border border-border/40">
                                                    <Building2 className="h-3.5 w-3.5 text-primary" />
                                                    <span className="font-semibold text-foreground">{categoryStats.companies}</span> Companies
                                                </div>
                                                <div className="flex items-center gap-1.5 text-muted-foreground bg-card/50 px-2.5 py-1 rounded-lg border border-border/40">
                                                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20" />
                                                    <span className="font-semibold text-foreground">{categoryStats.featuredJobs}</span> Featured
                                                </div>
                                                <div className="flex items-center gap-1.5 text-muted-foreground bg-card/50 px-2.5 py-1 rounded-lg border border-border/40">
                                                    <Flame className="h-3.5 w-3.5 text-rose-500" />
                                                    <span className="font-semibold text-foreground">{categoryStats.urgentJobs}</span> Urgent
                                                </div>
                                                <div className="flex items-center gap-1.5 text-muted-foreground bg-card/50 px-2.5 py-1 rounded-lg border border-border/40">
                                                    <Globe className="h-3.5 w-3.5 text-emerald-500" />
                                                    <span className="font-semibold text-foreground">{categoryStats.remoteJobs}</span> Remote
                                                </div>
                                                {categoryStats.avgSalary > 0 && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground bg-card/50 px-2.5 py-1 rounded-lg border border-border/40">
                                                        <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                                                        <span className="font-semibold text-foreground">${categoryStats.avgSalary.toLocaleString()}</span> Avg Salary
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action Bar */}
                            <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-4 border-t border-border/40">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsAlertDialogOpen(true)}
                                    className="text-xs font-medium gap-2 h-9 rounded-xl bg-card/80 hover:bg-card border-border/60 shadow-xs transition-all hover:border-primary/40"
                                >
                                    <Bell className="h-3.5 w-3.5 text-primary" />
                                    Set Job Alert
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleShare}
                                    className="text-xs font-medium gap-2 h-9 rounded-xl bg-card/80 hover:bg-card border-border/60 shadow-xs transition-all hover:border-primary/40"
                                >
                                    <Share2 className="h-3.5 w-3.5 text-blue-500" />
                                    Share Category
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setIsRefreshing(true);
                                        fetchCategoryJobs();
                                        addSuccess('Jobs refreshed successfully');
                                    }}
                                    disabled={isRefreshing}
                                    className="text-xs font-medium gap-2 h-9 rounded-xl bg-card/80 hover:bg-card border-border/60 shadow-xs transition-all hover:border-primary/40"
                                >
                                    {isRefreshing ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                                    ) : (
                                        <RefreshCw className="h-3.5 w-3.5 text-emerald-500" />
                                    )}
                                    Refresh Feed
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Country Geo-Targeting Badge Banner */}
                {countryCode && (
                    <div className="container mx-auto px-4 pt-4 max-w-6xl">
                        <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-4 py-3 rounded-2xl border border-emerald-500/20 backdrop-blur-md shadow-sm">
                            <div className="flex items-center gap-2.5">
                                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                                    <Globe className="h-4 w-4" />
                                </div>
                                <span>Prioritizing remote opportunities verified for applicants in <strong>{countryCode}</strong></span>
                            </div>
                            <Badge variant="outline" className="bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                                Geo-Matched
                            </Badge>
                        </div>
                    </div>
                )}

                {/* Sticky Glassmorphism Filter & Search Control Bar */}
                <section className="sticky top-0 z-30 bg-background/80 backdrop-blur-2xl border-b border-border/60 shadow-xs transition-all duration-200">
                    <div className="container mx-auto px-4 py-3.5 max-w-6xl">
                        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                            {/* Search Input with Shortcut Badge */}
                            <div className="relative w-full sm:max-w-md">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder={`Search ${displayName} roles or skills...`}
                                    value={searchQuery}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                                    className="pl-10 pr-16 h-10 text-sm rounded-xl bg-card/60 border-border/60 focus:bg-background transition-all shadow-xs focus:ring-2 focus:ring-primary/20"
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    {searchQuery ? (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-muted/80 transition-colors"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    ) : (
                                        <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-muted-foreground bg-muted/80 border border-border/60 rounded-md">
                                            ⌘K
                                        </kbd>
                                    )}
                                </div>
                            </div>

                            {/* Control Tools */}
                            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                                {/* Quick Toggles (Desktop) */}
                                <div className="hidden lg:flex items-center gap-1.5 border-r border-border/60 pr-3">
                                    <Button
                                        variant={isRemoteOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                                        className={cn('h-9 text-xs rounded-xl gap-1.5 shadow-xs transition-all', !isRemoteOnly && 'bg-card/80 border-border/60')}
                                    >
                                        <Globe className="h-3.5 w-3.5" />
                                        Remote
                                    </Button>
                                    <Button
                                        variant={isFeaturedOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                                        className={cn('h-9 text-xs rounded-xl gap-1.5 shadow-xs transition-all', !isFeaturedOnly && 'bg-card/80 border-border/60')}
                                    >
                                        <Star className="h-3.5 w-3.5" />
                                        Featured
                                    </Button>
                                    <Button
                                        variant={isUrgentOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                                        className={cn('h-9 text-xs rounded-xl gap-1.5 shadow-xs transition-all', !isUrgentOnly && 'bg-card/80 border-border/60')}
                                    >
                                        <Flame className="h-3.5 w-3.5 text-amber-500" />
                                        Urgent
                                    </Button>
                                </div>

                                {/* Desktop Filter Toggle Button */}
                                <Button
                                    variant={filterOpen || totalFilters > 0 ? "secondary" : "outline"}
                                    size="sm"
                                    onClick={() => setFilterOpen(!filterOpen)}
                                    className={cn(
                                        'hidden md:flex gap-2 h-9 text-xs rounded-xl shadow-xs transition-all',
                                        !filterOpen && totalFilters === 0 && 'bg-card/80 border-border/60'
                                    )}
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    Filter
                                    {totalFilters > 0 && (
                                        <Badge variant="default" className="h-4 px-1.5 text-[10px] bg-primary text-primary-foreground">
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
                                    className="md:hidden gap-2 flex-1 sm:flex-initial h-9 text-xs rounded-xl bg-card/80 border-border/60 shadow-xs"
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    Filter
                                    {totalFilters > 0 && (
                                        <Badge variant="default" className="h-4 px-1.5 text-[10px] bg-primary text-primary-foreground">
                                            {totalFilters}
                                        </Badge>
                                    )}
                                </Button>

                                {/* Grid / List Mode Switcher */}
                                <div className="flex items-center p-1 bg-card/80 rounded-xl border border-border/60 text-muted-foreground shadow-xs">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={cn(
                                            'p-1.5 rounded-lg transition-all duration-200',
                                            viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-xs' : 'hover:text-foreground hover:bg-muted/60'
                                        )}
                                        title="Grid view"
                                    >
                                        <Grid3x3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={cn(
                                            'p-1.5 rounded-lg transition-all duration-200',
                                            viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-xs' : 'hover:text-foreground hover:bg-muted/60'
                                        )}
                                        title="List view"
                                    >
                                        <List className="h-3.5 w-3.5" />
                                    </button>
                                </div>

                                {/* Sort Dropdown */}
                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-[140px] h-9 rounded-xl bg-card/80 border-border/60 text-xs shadow-xs focus:ring-2 focus:ring-primary/20">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border/60 shadow-xl backdrop-blur-2xl">
                                        {sortOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value} className="text-xs rounded-lg my-0.5">
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Collapsible Advanced Filter Panel (Desktop) */}
                        {filterOpen && (
                            <div className="mt-4 p-5 bg-card/90 border border-border/60 rounded-2xl shadow-xl shadow-black/[0.03] backdrop-blur-2xl animate-in slide-in-from-top-2 duration-200">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Employment Type */}
                                    <div className="space-y-2.5">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                                            Employment Type
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {jobTypes.map(type => (
                                                <button
                                                    key={type.value}
                                                    onClick={() => toggleFilter('types', type.value)}
                                                    className={cn(
                                                        'px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all duration-200 shadow-2xs',
                                                        selectedTypes.includes(type.value)
                                                            ? 'bg-primary text-primary-foreground border-primary shadow-xs ring-2 ring-primary/20'
                                                            : 'bg-background/80 hover:bg-muted text-muted-foreground border-border/80 hover:border-border'
                                                    )}
                                                >
                                                    {type.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Experience Level */}
                                    <div className="space-y-2.5">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                                            Experience Level
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {experienceLevels.map(level => (
                                                <button
                                                    key={level.value}
                                                    onClick={() => toggleFilter('experience', level.value)}
                                                    className={cn(
                                                        'px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all duration-200 shadow-2xs',
                                                        selectedExperience.includes(level.value)
                                                            ? 'bg-primary text-primary-foreground border-primary shadow-xs ring-2 ring-primary/20'
                                                            : 'bg-background/80 hover:bg-muted text-muted-foreground border-border/80 hover:border-border'
                                                    )}
                                                >
                                                    {level.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Salary Range */}
                                    <div className="space-y-2.5">
                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                                            Salary Range (Max)
                                        </span>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type="number"
                                                    value={selectedSalaryRange[0]}
                                                    onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                                                    className="h-9 text-xs rounded-xl bg-background/80 border-border/80"
                                                    placeholder="Min"
                                                />
                                                <span className="text-xs text-muted-foreground font-medium">to</span>
                                                <Input
                                                    type="number"
                                                    value={selectedSalaryRange[1]}
                                                    onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                                                    className="h-9 text-xs rounded-xl bg-background/80 border-border/80"
                                                    placeholder="Max"
                                                />
                                            </div>
                                            <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                                                <span>${selectedSalaryRange[0].toLocaleString()}</span>
                                                <span>${selectedSalaryRange[1].toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {totalFilters > 0 && (
                                    <div className="flex justify-end mt-5 pt-4 border-t border-border/60">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearFilters}
                                            className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5 rounded-lg"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                            Reset all filters
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                {/* Active Filter Pills Bar */}
                {totalFilters > 0 && (
                    <div className="container mx-auto px-4 pt-4 max-w-6xl">
                        <div className="flex flex-wrap items-center gap-2 p-3 bg-card/60 backdrop-blur-md rounded-2xl border border-border/60 shadow-xs">
                            <span className="text-xs font-semibold text-muted-foreground mr-1">Active Filters:</span>
                            
                            {isRemoteOnly && (
                                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20">
                                    <Globe className="h-3 w-3" /> Remote
                                    <button onClick={() => setIsRemoteOnly(false)} className="hover:text-destructive p-0.5 rounded-full hover:bg-background/80 transition-colors">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}
                            
                            {isFeaturedOnly && (
                                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20">
                                    <Star className="h-3 w-3" /> Featured
                                    <button onClick={() => setIsFeaturedOnly(false)} className="hover:text-destructive p-0.5 rounded-full hover:bg-background/80 transition-colors">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}
                            
                            {isUrgentOnly && (
                                <Badge variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20">
                                    <Flame className="h-3 w-3 text-amber-500" /> Urgent
                                    <button onClick={() => setIsUrgentOnly(false)} className="hover:text-destructive p-0.5 rounded-full hover:bg-background/80 transition-colors">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}

                            {selectedTypes.map(type => {
                                const label = jobTypes.find(t => t.value === type)?.label || type;
                                return (
                                    <Badge key={type} variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20">
                                        {label}
                                        <button onClick={() => toggleFilter('types', type)} className="hover:text-destructive p-0.5 rounded-full hover:bg-background/80 transition-colors">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                );
                            })}

                            {selectedExperience.map(exp => {
                                const label = experienceLevels.find(e => e.value === exp)?.label || exp;
                                return (
                                    <Badge key={exp} variant="secondary" className="gap-1.5 pl-3 pr-2 py-1 text-xs rounded-xl bg-primary/10 text-primary border border-primary/20">
                                        {label}
                                        <button onClick={() => toggleFilter('experience', exp)} className="hover:text-destructive p-0.5 rounded-full hover:bg-background/80 transition-colors">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                );
                            })}

                            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7 px-2.5 ml-auto text-muted-foreground hover:text-foreground rounded-lg">
                                Clear All
                            </Button>
                        </div>
                    </div>
                )}

                {/* Main Content Area */}
                <section className="container mx-auto px-4 py-8 max-w-6xl">
                    <div className="flex items-center justify-between mb-5">
                        <p className="text-xs font-medium text-muted-foreground">
                            Showing <span className="font-bold text-foreground">{filteredAndSortedJobs.length}</span> verified opportunities
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-card/60 px-3 py-1.5 rounded-full border border-border/40 shadow-2xs">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            <span>Real-time updates active</span>
                        </div>
                    </div>

                    {/* Job Listings Grid / List */}
                    {filteredAndSortedJobs.length > 0 ? (
                        <div className={cn(
                            'grid gap-5',
                            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                        )}>
                            {filteredAndSortedJobs.map((job) => (
                                <JobCard
                                    key={job.id}
                                    job={transformJobForCard(job)}
                                    viewMode={viewMode}
                                    onSave={() => toggleSaveJob(job.id)}
                                    onShare={() => {
                                        const url = `${window.location.origin}/jobs/${job.slug}`;
                                        navigator.clipboard.writeText(url);
                                        addSuccess('Job link copied to clipboard');
                                    }}
                                    onApply={() => handleApply(job)}
                                    onPreview={() => {
                                        setPreviewJob(job);
                                        setIsPreviewOpen(true);
                                        trackView(job);
                                    }}
                                    onAlert={() => createJobAlert()}
                                />
                            ))}
                        </div>
                    ) : (
                        /* Empty Search Result State */
                        <div className="text-center py-20 px-6 border border-dashed border-border/80 rounded-3xl bg-card/30 backdrop-blur-xl shadow-xl shadow-black/[0.01]">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-muted border border-border/80 flex items-center justify-center mb-5 text-muted-foreground shadow-inner">
                                <Briefcase className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No matching roles found</h3>
                            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8 leading-relaxed">
                                We couldn&apos;t find any opportunities in <span className="font-semibold text-foreground">{displayName}</span> matching your active search or filter criteria.
                            </p>
                            {(searchQuery || totalFilters > 0) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="gap-2 text-xs font-medium rounded-xl shadow-xs"
                                >
                                    <X className="h-4 w-4" />
                                    Clear Active Filters
                                </Button>
                            )}
                        </div>
                    )}
                </section>

                {/* Related Categories Grid - ✅ Uses database icons */}
                {relatedCategories.length > 0 && (
                    <section className="container mx-auto px-4 py-12 max-w-6xl border-t border-border/60">
                        <h2 className="text-lg font-bold mb-6 tracking-tight">Explore Related Categories</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {relatedCategories.map((cat) => (
                                <Link
                                    key={cat.id}
                                    href={`/categories/${cat.slug}`}
                                    className="p-5 rounded-2xl bg-card/80 border border-border/60 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 text-center group backdrop-blur-xl flex flex-col items-center justify-center"
                                >
                                    <div className="p-3 rounded-xl bg-primary/10 text-primary mb-3 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                                        {cat.icon ? (
                                            <span className="text-3xl">{cat.icon}</span>
                                        ) : (
                                            <Hash className="h-6 w-6" />
                                        )}
                                    </div>
                                    <p className="text-xs font-semibold truncate w-full text-foreground group-hover:text-primary transition-colors">{cat.name}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Mobile Filter Drawer */}
                {isMobileFilterOpen && (
                    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex justify-end flex-col animate-in fade-in duration-200">
                        <div className="bg-card border-t border-border/80 rounded-t-3xl p-6 space-y-6 max-h-[85vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom duration-300">
                            <div className="flex items-center justify-between border-b border-border/60 pb-4">
                                <h3 className="font-bold text-base">Filter Opportunities</h3>
                                <button onClick={() => setIsMobileFilterOpen(false)} className="text-muted-foreground hover:text-foreground p-1.5 rounded-full hover:bg-muted/80 transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-3">Quick Toggles</span>
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            variant={isRemoteOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                                            className="text-xs gap-1.5 rounded-xl"
                                        >
                                            <Globe className="h-3.5 w-3.5" /> Remote
                                        </Button>
                                        <Button
                                            variant={isFeaturedOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                                            className="text-xs gap-1.5 rounded-xl"
                                        >
                                            <Star className="h-3.5 w-3.5" /> Featured
                                        </Button>
                                        <Button
                                            variant={isUrgentOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                                            className="text-xs gap-1.5 rounded-xl"
                                        >
                                            <Flame className="h-3.5 w-3.5 text-amber-500" /> Urgent
                                        </Button>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-3">Job Type</span>
                                    <div className="flex flex-wrap gap-2">
                                        {jobTypes.map(type => (
                                            <button
                                                key={type.value}
                                                onClick={() => toggleFilter('types', type.value)}
                                                className={cn(
                                                    'px-3.5 py-2 rounded-xl text-xs font-medium border transition-all',
                                                    selectedTypes.includes(type.value)
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                                        : 'bg-background text-muted-foreground border-border/80'
                                                )}
                                            >
                                                {type.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-3">Experience</span>
                                    <div className="flex flex-wrap gap-2">
                                        {experienceLevels.map(level => (
                                            <button
                                                key={level.value}
                                                onClick={() => toggleFilter('experience', level.value)}
                                                className={cn(
                                                    'px-3.5 py-2 rounded-xl text-xs font-medium border transition-all',
                                                    selectedExperience.includes(level.value)
                                                        ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                                        : 'bg-background text-muted-foreground border-border/80'
                                                )}
                                            >
                                                {level.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-3">Salary Range (Max)</span>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={selectedSalaryRange[0]}
                                            onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                                            className="h-9 text-xs rounded-xl"
                                            placeholder="Min"
                                        />
                                        <span className="text-xs text-muted-foreground">to</span>
                                        <Input
                                            type="number"
                                            value={selectedSalaryRange[1]}
                                            onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                                            className="h-9 text-xs rounded-xl"
                                            placeholder="Max"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-border/60">
                                <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1 text-xs rounded-xl h-10">
                                    Reset All
                                </Button>
                                <Button size="sm" onClick={() => setIsMobileFilterOpen(false)} className="flex-1 text-xs rounded-xl h-10 shadow-md">
                                    Apply Filters ({totalFilters})
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Job Preview Dialog */}
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border-border/80 shadow-2xl backdrop-blur-2xl">
                        {previewJob && (
                            <>
                                <DialogHeader className="space-y-2">
                                    <DialogTitle className="text-xl font-bold">{previewJob.title}</DialogTitle>
                                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        <span>{previewJob.company}</span>
                                    </div>
                                </DialogHeader>
                                <div className="space-y-5 py-3">
                                    <div className="grid grid-cols-2 gap-4 text-sm p-4 rounded-2xl bg-muted/40 border border-border/60">
                                        <div>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Location</p>
                                            <p className="font-semibold text-foreground mt-0.5">{previewJob.isRemote ? 'Remote' : previewJob.location || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Employment Type</p>
                                            <p className="font-semibold text-foreground capitalize mt-0.5">{previewJob.type}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Salary Compensation</p>
                                            <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                                                {previewJob.salary}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Posted Date</p>
                                            <p className="font-semibold text-foreground mt-0.5">{previewJob.postedTime}</p>
                                        </div>

                                        {previewJob.countries && previewJob.countries.length > 0 && (
                                            <div className="col-span-2 pt-2 border-t border-border/60">
                                                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-2">Eligible Countries</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {previewJob.countries.map((country) => (
                                                        <Badge
                                                            key={country}
                                                            variant={countryCode && country.toLowerCase() === countryCode.toLowerCase() ? 'default' : 'outline'}
                                                            className="rounded-xl px-2.5 py-0.5 text-xs font-medium"
                                                        >
                                                            {country}
                                                            {countryCode && country.toLowerCase() === countryCode.toLowerCase() && (
                                                                <CheckCircle2 className="h-3 w-3 ml-1 text-primary-foreground" />
                                                            )}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {previewJob.requiredSkills && previewJob.requiredSkills.length > 0 && (
                                            <div className="col-span-2 pt-2 border-t border-border/60">
                                                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-2">Required Skills</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {previewJob.requiredSkills.map((skill) => (
                                                        <Badge key={skill} variant="secondary" className="rounded-xl px-2.5 py-0.5 text-xs bg-card border border-border/60">
                                                            {skill}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {previewJob.referralUrl && (
                                            <div className="col-span-2 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                                <p className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-medium">
                                                    <Gift className="h-4 w-4 shrink-0 text-emerald-500" />
                                                    Applying through this link helps support our platform at no additional cost to you.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3 pt-2">
                                        <Button
                                            className="flex-1 gap-2 rounded-xl shadow-md h-11 font-semibold"
                                            onClick={() => {
                                                handleApply(previewJob);
                                                setIsPreviewOpen(false);
                                            }}
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                            Apply Now
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="rounded-xl h-11 px-4 border-border/80"
                                            onClick={() => toggleSaveJob(previewJob.id)}
                                            disabled={isSaving}
                                        >
                                            {savedJobs.has(previewJob.id) ? (
                                                <BookmarkCheck className="h-5 w-5 text-primary fill-primary/20" />
                                            ) : (
                                                <Bookmark className="h-5 w-5" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="rounded-xl h-11 px-4 border-border/80"
                                            onClick={() => {
                                                const url = `${window.location.origin}/jobs/${previewJob.slug}`;
                                                navigator.clipboard.writeText(url);
                                                addSuccess('Job link copied to clipboard');
                                            }}
                                        >
                                            <Copy className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Share Dialog */}
                <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
                    <DialogContent className="rounded-3xl border-border/80 shadow-2xl backdrop-blur-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold">Share this category</DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Spread the word about {displayName} opportunities with your professional network.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <div className="flex gap-2">
                                <Input
                                    value={typeof window !== 'undefined' ? window.location.href : ''}
                                    readOnly
                                    className="flex-1 text-xs rounded-xl bg-muted/40"
                                />
                                <Button
                                    variant="outline"
                                    onClick={async () => {
                                        await navigator.clipboard.writeText(window.location.href);
                                        addSuccess('Link copied to clipboard');
                                        setIsShareDialogOpen(false);
                                    }}
                                    className="rounded-xl px-4"
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="grid grid-cols-3 gap-2.5 pt-2">
                                <Button
                                    variant="outline"
                                    className="gap-2 text-xs rounded-xl h-11 border-border/80 bg-card/60 hover:bg-card"
                                    onClick={() => {
                                        window.open(
                                            `https://twitter.com/intent/tweet?text=Explore ${displayName} AI training opportunities on AI Seeker&url=${encodeURIComponent(window.location.href)}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <FaTwitter className="h-4 w-4 text-sky-500" />
                                    Twitter
                                </Button>
                                <Button
                                    variant="outline"
                                    className="gap-2 text-xs rounded-xl h-11 border-border/80 bg-card/60 hover:bg-card"
                                    onClick={() => {
                                        window.open(
                                            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <FaLinkedin className="h-4 w-4 text-blue-600" />
                                    LinkedIn
                                </Button>
                                <Button
                                    variant="outline"
                                    className="gap-2 text-xs rounded-xl h-11 border-border/80 bg-card/60 hover:bg-card"
                                    onClick={() => {
                                        window.open(
                                            `mailto:?subject=${displayName} Jobs on AI Seeker&body=Check out these ${displayName} opportunities: ${window.location.href}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <Mail className="h-4 w-4 text-primary" />
                                    Email
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Job Alert Dialog */}
                <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
                    <DialogContent className="rounded-3xl border-border/80 shadow-2xl backdrop-blur-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold">Create Job Alert</DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Get instant notifications when new roles are posted in <strong>{displayName}</strong>.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <div className="p-4 bg-muted/40 rounded-2xl border border-border/60">
                                <div className="flex items-center gap-3.5">
                                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                                        <Bell className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm text-foreground">{displayName}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {jobs.length} currently active positions
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                We will send you a daily or weekly digest whenever new verified training positions match this category.
                            </p>
                        </div>
                        <DialogFooter className="gap-2 pt-2">
                            <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)} className="rounded-xl h-10 text-xs">
                                Cancel
                            </Button>
                            <Button onClick={createJobAlert} className="rounded-xl h-10 text-xs shadow-md">
                                Confirm & Create Alert
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </TooltipProvider>
    );
}

// =============================================
// ✅ EXPORT WITH ERROR BOUNDARY
// =============================================

export default function CategoryPage() {
    return (
        <ErrorBoundary
            variant="hero"
            showReport={true}
            onError={(error, errorInfo) => {
                console.error('Category page error:', error);
                if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
                    // Send to your error tracking service
                }
            }}
            onReset={() => {
                window.location.reload();
            }}
        >
            <CategoryContent />
        </ErrorBoundary>
    );
}