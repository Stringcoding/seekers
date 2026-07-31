'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    // Core icons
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
    Mail,           // ✅ Added - for share dialog email
    ArrowRight,     // ✅ Added - for links
    ChevronRight,   // ✅ Added - for breadcrumb
    Bookmark,       // ✅ Added - for save/unsave
    BookmarkCheck,  // ✅ Added - for saved state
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

// =============================================
// TYPES - FULLY MATCHING YOUR SCHEMA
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
    categoryArray: string[]; // From jobs.category column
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
// SALARY HELPER
// =============================================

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
// COMPONENT
// =============================================

export default function CategoryPage() {
    const params = useParams();
    const router = useRouter();
    const { addError, addSuccess, addInfo } = useToast();
    const { user } = useAuth();
    const { country } = useCountry();
    const supabase = createClient();
    const searchInputRef = useRef<HTMLInputElement>(null);

    const slug = (params?.slug as string) || '';
    const countryCode = country?.code || null;

    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [categoryName, setCategoryName] = useState('');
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
    // FETCH CATEGORY JOBS - FULLY ENHANCED
    // ============================================

    const fetchCategoryJobs = useCallback(async () => {
        setIsLoading(true);
        setIsRefreshing(false);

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
                setCategoryStats(null);
                setIsLoading(false);
                return;
            }

            // 3. Get job details with company info - ✅ FIXED: removed 'salary', added status/expires filters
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
                .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

            if (jobsError) throw jobsError;

            // 4. Get categories for each job and combine with category array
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

                    // Format salary using helper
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

                    // Check if available in user's country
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

            // Calculate category stats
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

            // Fetch related categories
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

    useEffect(() => {
        if (slug) {
            fetchCategoryJobs();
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
                // Search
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

                // Quick Toggles
                if (isRemoteOnly && !job.isRemote) return false;
                if (isUrgentOnly && !job.isUrgent) return false;
                if (isFeaturedOnly && !job.isFeatured) return false;

                // Types
                if (selectedTypes.length > 0 && !selectedTypes.includes(job.type)) {
                    return false;
                }

                // Experience
                if (selectedExperience.length > 0 && (!job.experienceLevel || !selectedExperience.includes(job.experienceLevel))) {
                    return false;
                }

                // Salary Range
                if (job.salaryMax && (job.salaryMax < selectedSalaryRange[0] || job.salaryMax > selectedSalaryRange[1])) {
                    return false;
                }

                return true;
            })
            .sort((a, b) => {
                // Country priority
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

    // ============================================
    // TRANSFORM JOB FOR CARD
    // ============================================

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

    // ============================================
    // MAIN RENDER
    // ============================================

    return (
        <TooltipProvider>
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

                                    {/* Category Stats */}
                                    {categoryStats && (
                                        <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-border/40">
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Building2 className="h-3.5 w-3.5 text-primary" />
                                                <span className="font-medium">{categoryStats.companies}</span> companies
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Star className="h-3.5 w-3.5 text-amber-500" />
                                                <span className="font-medium">{categoryStats.featuredJobs}</span> featured
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Flame className="h-3.5 w-3.5 text-rose-500" />
                                                <span className="font-medium">{categoryStats.urgentJobs}</span> urgent
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Globe className="h-3.5 w-3.5 text-emerald-500" />
                                                <span className="font-medium">{categoryStats.remoteJobs}</span> remote
                                            </div>
                                            {categoryStats.avgSalary > 0 && (
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                                                    <span className="font-medium">${categoryStats.avgSalary.toLocaleString()}</span> avg salary
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-border/40">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsAlertDialogOpen(true)}
                                    className="text-xs gap-1.5 h-8"
                                >
                                    <Bell className="h-3.5 w-3.5" />
                                    Alert
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleShare}
                                    className="text-xs gap-1.5 h-8"
                                >
                                    <Share2 className="h-3.5 w-3.5" />
                                    Share
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setIsRefreshing(true);
                                        fetchCategoryJobs();
                                        addSuccess('Jobs refreshed');
                                    }}
                                    disabled={isRefreshing}
                                    className="text-xs gap-1.5 h-8"
                                >
                                    {isRefreshing ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <RefreshCw className="h-3.5 w-3.5" />
                                    )}
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Country Detection Banner */}
                {countryCode && (
                    <div className="container mx-auto px-4 pt-4 max-w-6xl">
                        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
                            <Globe className="h-3.5 w-3.5" />
                            <span>Showing jobs available in <strong>{countryCode}</strong></span>
                        </div>
                    </div>
                )}

                {/* Sticky Filter & Search Control Bar */}
                <section className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b">
                    <div className="container mx-auto px-4 py-3 max-w-6xl">
                        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                            {/* Search Input */}
                            <div className="relative w-full sm:max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder={`Search ${displayName} roles or companies... (Ctrl+K)`}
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
                                {/* Quick Toggles */}
                                <div className="hidden lg:flex items-center gap-1 border-r border-border/60 pr-2">
                                    <Button
                                        variant={isRemoteOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                                        className="h-8 text-xs rounded-lg gap-1"
                                    >
                                        <Globe className="h-3.5 w-3.5" />
                                        Remote
                                    </Button>
                                    <Button
                                        variant={isFeaturedOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                                        className="h-8 text-xs rounded-lg gap-1"
                                    >
                                        <Star className="h-3.5 w-3.5" />
                                        Featured
                                    </Button>
                                    <Button
                                        variant={isUrgentOnly ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                                        className="h-8 text-xs rounded-lg gap-1"
                                    >
                                        <Flame className="h-3.5 w-3.5 text-amber-500" />
                                        Urgent
                                    </Button>
                                </div>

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
                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-[130px] h-9 rounded-lg bg-muted/40 border-muted/20 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {sortOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Desktop Collapsible Filter Panel */}
                        {filterOpen && (
                            <div className="mt-3 p-4 bg-muted/20 border rounded-xl animate-in slide-in-from-top-1 duration-150">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

                                    <div>
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                                            Salary Range
                                        </span>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type="number"
                                                    value={selectedSalaryRange[0]}
                                                    onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                                                    className="h-8 text-xs rounded-md"
                                                    placeholder="Min"
                                                />
                                                <span className="text-xs text-muted-foreground">to</span>
                                                <Input
                                                    type="number"
                                                    value={selectedSalaryRange[1]}
                                                    onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                                                    className="h-8 text-xs rounded-md"
                                                    placeholder="Max"
                                                />
                                            </div>
                                            <div className="flex justify-between text-[10px] text-muted-foreground">
                                                <span>${selectedSalaryRange[0].toLocaleString()}</span>
                                                <span>${selectedSalaryRange[1].toLocaleString()}</span>
                                            </div>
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

                {/* Active Filter Pills */}
                {totalFilters > 0 && (
                    <div className="container mx-auto px-4 pt-4 max-w-6xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-muted-foreground mr-1">Active Filters:</span>
                            
                            {isRemoteOnly && (
                                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                                    <Globe className="h-3 w-3" /> Remote
                                    <button onClick={() => setIsRemoteOnly(false)} className="hover:text-destructive">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}
                            
                            {isFeaturedOnly && (
                                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                                    <Star className="h-3 w-3" /> Featured
                                    <button onClick={() => setIsFeaturedOnly(false)} className="hover:text-destructive">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}
                            
                            {isUrgentOnly && (
                                <Badge variant="secondary" className="gap-1 pr-1 text-xs">
                                    <Flame className="h-3 w-3" /> Urgent
                                    <button onClick={() => setIsUrgentOnly(false)} className="hover:text-destructive">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            )}

                            {selectedTypes.map(type => {
                                const label = jobTypes.find(t => t.value === type)?.label || type;
                                return (
                                    <Badge key={type} variant="secondary" className="gap-1 pr-1 text-xs">
                                        {label}
                                        <button onClick={() => toggleFilter('types', type)} className="hover:text-destructive">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                );
                            })}

                            {selectedExperience.map(exp => {
                                const label = experienceLevels.find(e => e.value === exp)?.label || exp;
                                return (
                                    <Badge key={exp} variant="secondary" className="gap-1 pr-1 text-xs">
                                        {label}
                                        <button onClick={() => toggleFilter('experience', exp)} className="hover:text-destructive">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                );
                            })}

                            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-6 px-2 text-muted-foreground hover:text-foreground">
                                Clear All
                            </Button>
                        </div>
                    </div>
                )}

                {/* Main Content Area */}
                <section className="container mx-auto px-4 py-8 max-w-6xl">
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
                                    onAlert={() => {
                                        // Create alert for this specific job
                                        createJobAlert();
                                    }}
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

                {/* Related Categories */}
                {relatedCategories.length > 0 && (
                    <section className="container mx-auto px-4 py-8 max-w-6xl border-t">
                        <h2 className="text-base font-bold mb-4">Explore Related Categories</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {relatedCategories.map((cat) => (
                                <Link
                                    key={cat.id}
                                    href={`/categories/${cat.slug}`}
                                    className="p-4 rounded-xl bg-card border hover:border-primary/40 transition-all text-center group"
                                >
                                    <div className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">
                                        {CATEGORY_INFO[cat.slug]?.icon || <Hash className="h-6 w-6 text-primary mx-auto" />}
                                    </div>
                                    <p className="text-xs font-medium truncate">{cat.name}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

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
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Quick Toggles</span>
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            variant={isRemoteOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsRemoteOnly(!isRemoteOnly)}
                                            className="text-xs gap-1"
                                        >
                                            <Globe className="h-3.5 w-3.5" /> Remote
                                        </Button>
                                        <Button
                                            variant={isFeaturedOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                                            className="text-xs gap-1"
                                        >
                                            <Star className="h-3.5 w-3.5" /> Featured
                                        </Button>
                                        <Button
                                            variant={isUrgentOnly ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setIsUrgentOnly(!isUrgentOnly)}
                                            className="text-xs gap-1"
                                        >
                                            <Flame className="h-3.5 w-3.5" /> Urgent
                                        </Button>
                                    </div>
                                </div>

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

                                <div>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Salary Range</span>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={selectedSalaryRange[0]}
                                            onChange={(e) => setSelectedSalaryRange([Number(e.target.value), selectedSalaryRange[1]])}
                                            className="h-8 text-xs rounded-md"
                                            placeholder="Min"
                                        />
                                        <span className="text-xs text-muted-foreground">to</span>
                                        <Input
                                            type="number"
                                            value={selectedSalaryRange[1]}
                                            onChange={(e) => setSelectedSalaryRange([selectedSalaryRange[0], Number(e.target.value)])}
                                            className="h-8 text-xs rounded-md"
                                            placeholder="Max"
                                        />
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

                {/* Job Preview Dialog */}
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        {previewJob && (
                            <>
                                <DialogHeader>
                                    <DialogTitle>{previewJob.title}</DialogTitle>
                                    <DialogDescription>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Building2 className="h-4 w-4" />
                                            {previewJob.company}
                                            {previewJob.companyVerified && (
                                                <BadgeCheck className="h-4 w-4 text-blue-500" />
                                            )}
                                        </div>
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">Location</p>
                                            <p>{previewJob.isRemote ? 'Remote' : previewJob.location || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Type</p>
                                            <p className="capitalize">{previewJob.type}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Salary</p>
                                            <p className="font-medium text-emerald-600 dark:text-emerald-400">
                                                {previewJob.salary}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Posted</p>
                                            <p>{previewJob.postedTime}</p>
                                        </div>
                                        {previewJob.countries && previewJob.countries.length > 0 && (
                                            <div className="col-span-2">
                                                <p className="text-muted-foreground">Available In</p>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {previewJob.countries.map((country) => (
                                                        <Badge
                                                            key={country}
                                                            variant={countryCode && country.toLowerCase() === countryCode.toLowerCase() ? 'default' : 'outline'}
                                                        >
                                                            {country}
                                                            {countryCode && country.toLowerCase() === countryCode.toLowerCase() && (
                                                                <CheckCircle2 className="h-3 w-3 ml-1" />
                                                            )}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {previewJob.requiredSkills && previewJob.requiredSkills.length > 0 && (
                                            <div className="col-span-2">
                                                <p className="text-muted-foreground">Required Skills</p>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {previewJob.requiredSkills.map((skill) => (
                                                        <Badge key={skill} variant="secondary">{skill}</Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {previewJob.referralUrl && (
                                            <div className="col-span-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                                    <Gift className="h-4 w-4" />
                                                    Applying through this link helps support our platform at no additional cost to you.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2 pt-4 border-t">
                                        <Button
                                            className="flex-1 gap-2"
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
                                            className="flex-1"
                                            onClick={() => toggleSaveJob(previewJob.id)}
                                            disabled={isSaving}
                                        >
                                            {savedJobs.has(previewJob.id) ? (
                                                <>
                                                    <Bookmark className="h-4 w-4 fill-primary text-primary mr-2" />
                                                    Saved
                                                </>
                                            ) : (
                                                <>
                                                    <Bookmark className="h-4 w-4 mr-2" />
                                                    Save
                                                </>
                                            )}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                const url = `${window.location.origin}/jobs/${previewJob.slug}`;
                                                navigator.clipboard.writeText(url);
                                                addSuccess('Job link copied to clipboard');
                                            }}
                                        >
                                            <Copy className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Share Dialog */}
                <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Share this category</DialogTitle>
                            <DialogDescription>
                                Share {displayName} opportunities with your network
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <Input
                                    value={window.location.href}
                                    readOnly
                                    className="flex-1"
                                />
                                <Button
                                    variant="outline"
                                    onClick={async () => {
                                        await navigator.clipboard.writeText(window.location.href);
                                        addSuccess('Link copied to clipboard');
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    className="flex-1 gap-2"
                                    onClick={() => {
                                        window.open(
                                            `https://twitter.com/intent/tweet?text=Explore ${displayName} AI training opportunities on AI Seeker&url=${encodeURIComponent(window.location.href)}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <FaTwitter className="h-4 w-4" />
                                    Twitter
                                </Button>
                                <Button
                                    variant="outline"
                                    className="flex-1 gap-2"
                                    onClick={() => {
                                        window.open(
                                            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <FaLinkedin className="h-4 w-4" />
                                    LinkedIn
                                </Button>
                                <Button
                                    variant="outline"
                                    className="flex-1 gap-2"
                                    onClick={() => {
                                        window.open(
                                            `mailto:?subject=${displayName} Jobs on AI Seeker&body=Check out these ${displayName} opportunities: ${window.location.href}`,
                                            '_blank'
                                        );
                                        setIsShareDialogOpen(false);
                                    }}
                                >
                                    <Mail className="h-4 w-4" />
                                    Email
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Job Alert Dialog */}
                <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Job Alert</DialogTitle>
                            <DialogDescription>
                                Get notified when new jobs are posted in <strong>{displayName}</strong>.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="p-4 bg-muted/30 rounded-lg border border-border/50">
                                <div className="flex items-center gap-3">
                                    <Bell className="h-5 w-5 text-primary" />
                                    <div>
                                        <p className="font-medium">{displayName}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {jobs.length} active opportunities
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                We'll send you an email when new jobs match these criteria.
                            </p>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsAlertDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={createJobAlert}>
                                Create Alert
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </TooltipProvider>
    );
}