// src/app/(public)/search/page.tsx

import { createClient } from '@/lib/supabase/server';
import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import { getCountryName, getCountryFlag, getCountrySlug } from '@/lib/utils/country';
import { JobCard } from '@/components/jobs/job-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/shared/pagination';
import { ErrorBoundary } from '@/components/shared/error-boundary'; // ✅ ADDED
import {
    Search,
    Globe,
    MapPin,
    Briefcase,
    Building2,
    Filter,
    SlidersHorizontal,
    ChevronDown,
    X,
    AlertCircle,
    ArrowLeft,
    TrendingUp,
    Sparkles,
    Clock,
    DollarSign,
    Users,
    Eye,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

// ============================================================
// TYPES
// ============================================================

interface SearchPageProps {
    searchParams: Promise<{
        q?: string;
        page?: string;
        category?: string;
        type?: string;
        remote?: string;
        sort?: string;
        country?: string;
    }>;
}

interface JobWithCompany {
    id: string;
    title: string;
    slug: string;
    employment_type: string;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    salary_type: string | null;
    is_remote: boolean;
    location: string | null;
    is_featured: boolean;
    is_urgent: boolean;
    posted_at: string;
    is_worldwide: boolean;
    countries: string[];
    companies: {
        name: string;
        slug: string;
        logo_url: string | null;
        is_verified: boolean;
    } | null;
}

// ============================================================
// HELPERS
// ============================================================

const SALARY_TYPE_SUFFIX: Record<string, string> = {
    hourly: '/hr',
    yearly: '/yr',
    monthly: '/mo',
    'per-project': '/project',
    'per-task': '/task',
};

function getSalarySuffix(salaryType?: string | null): string {
    if (!salaryType) return '';
    return SALARY_TYPE_SUFFIX[salaryType] || '';
}

function formatSalary(currency?: string | null, min?: number | null, max?: number | null, type?: string | null) {
    if (min == null || max == null) return 'Competitive';

    const display = `${currency || '$'}${min.toLocaleString()} - ${currency || '$'}${max.toLocaleString()}`;
    if (type) {
        return `${display} ${getSalarySuffix(type)}`;
    }
    return display;
}

function formatPostedDate(date?: string | null) {
    if (!date) return '';
    try {
        return new Date(date).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    } catch {
        return '';
    }
}

function getSearchParamValue(param: string | undefined): string {
    return param || '';
}

function getCountryFromParam(countryParam?: string): string | null {
    if (!countryParam) return null;

    if (countryParam.length === 2) {
        return countryParam.toUpperCase();
    }

    const slugMap: Record<string, string> = {
        nigeria: 'NG',
        'united-states': 'US',
        usa: 'US',
        'united-kingdom': 'GB',
        uk: 'GB',
        canada: 'CA',
        india: 'IN',
        kenya: 'KE',
        ghana: 'GH',
        'south-africa': 'ZA',
        australia: 'AU',
        germany: 'DE',
        philippines: 'PH',
        brazil: 'BR',
    };

    return slugMap[countryParam.toLowerCase()] || null;
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
    const params = await searchParams;
    const query = params.q || '';

    if (!query) {
        return {
            title: 'Search AI Jobs | AI Seeker',
            description: 'Search for AI training, data annotation, and machine learning jobs from top global platforms.',
        };
    }

    const countryParam = params.country;
    const countryCode = getCountryFromParam(countryParam);
    const countryName = countryCode ? getCountryName(countryCode) : null;
    const countryFlag = countryCode ? getCountryFlag(countryCode) : null;

    const title = countryName
        ? `${query} AI Jobs in ${countryName} | AI Seeker`
        : `Search Results for "${query}" | AI Seeker`;

    const description = countryName
        ? `Search results for "${query}" AI jobs available in ${countryName}. Find remote AI training and data annotation opportunities.`
        : `Search results for "${query}" AI jobs. Find remote AI training, data annotation, and machine learning opportunities.`;

    return {
        title,
        description,
        keywords: [query, 'AI jobs', 'search', 'remote AI jobs', 'AI training'],
        openGraph: {
            title,
            description,
            url: `https://aiseeker.com/search?q=${encodeURIComponent(query)}${countryParam ? `&country=${countryParam}` : ''}`,
            type: 'website',
            images: [
                {
                    url: '/Seekers.jpg',
                    width: 1200,
                    height: 630,
                    alt: `Search results for "${query}"`,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ['/Seekers.jpg'],
        },
        alternates: {
            canonical: `https://aiseeker.com/search?q=${encodeURIComponent(query)}`,
        },
    };
}

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 120;

// ============================================================
// LOADING SKELETON
// ============================================================

function SearchSkeleton() {
    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="mt-1 h-4 w-32" />
                </div>
                <Skeleton className="h-10 w-32" />
            </div>
            {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border/60 bg-card p-5">
                    <div className="flex gap-4">
                        <Skeleton className="h-12 w-12 rounded-xl" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <div className="flex gap-2 pt-2">
                                <Skeleton className="h-6 w-16" />
                                <Skeleton className="h-6 w-20" />
                                <Skeleton className="h-6 w-16" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ============================================================
// STATS BADGE COMPONENT
// ============================================================

function StatBadge({ icon: Icon, label, value }: { icon: any; label: string; value: number | string }) {
    return (
        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
            <Icon className="h-4 w-4 text-primary" />
            <div>
                <div className="text-sm font-black">{typeof value === 'number' ? value.toLocaleString() : value}</div>
                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">{label}</div>
            </div>
        </div>
    );
}

// ============================================================
// SEARCH RESULTS COMPONENT
// ============================================================

async function SearchResults({ searchParams }: SearchPageProps) {
    const params = await searchParams;

    const query = params.q || '';
    const page = parseInt(params.page || '1', 10) || 1;
    const category = params.category || '';
    const type = params.type || '';
    const remote = params.remote || '';
    const sort = params.sort || 'relevance';
    const countryParam = params.country || '';

    const ITEMS_PER_PAGE = 12;
    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    if (!query) {
        redirect('/jobs');
    }

    const supabase = await createClient();

    // ============================================================
    // GET USER COUNTRY PREFERENCE
    // ============================================================

    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    const isBot = /bot|crawl|spider|facebook|twitter|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot/i.test(userAgent);

    let userCountry = 'US';
    let userCountryName = 'United States';
    let userCountryFlag = '🇺🇸';
    let userCountrySlug = 'united-states';

    if (!isBot) {
        try {
            const preference = await getCountryPreference();
            if (preference && !preference.isWorldwide) {
                userCountry = preference.countryCode;
                userCountryName = getCountryName(preference.countryCode) || 'United States';
                userCountryFlag = getCountryFlag(preference.countryCode) || '🇺🇸';
                userCountrySlug = getCountrySlug(preference.countryCode);
            }
        } catch (error) {
            console.error('Error getting country preference:', error);
        }
    }

    const urlCountryCode = getCountryFromParam(countryParam);
    const effectiveCountry = urlCountryCode || userCountry;
    const effectiveCountryName = getCountryName(effectiveCountry) || effectiveCountry;
    const effectiveCountryFlag = getCountryFlag(effectiveCountry) || '🌍';

    // ============================================================
    // BUILD SEARCH QUERY
    // ============================================================

    const safeQuery = query.trim().replace(/[%_]/g, '').replace(/,/g, ' ').slice(0, 100);

    let searchQuery = supabase
        .from('jobs')
        .select(
            `
        id,
        title,
        slug,
        employment_type,
        salary_min,
        salary_max,
        salary_currency,
        salary_type,
        is_remote,
        location,
        is_featured,
        is_urgent,
        posted_at,
        is_worldwide,
        countries,
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
            { count: 'exact' }
        )
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`)
        .or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%,requirements.ilike.%${safeQuery}%`);

    // ============================================================
    // APPLY FILTERS
    // ============================================================

    if (category) {
        const { data: categoryData } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', category)
            .single();

        if (categoryData) {
            const { data: jobCategories } = await supabase
                .from('job_categories')
                .select('job_id')
                .eq('category_id', categoryData.id);

            const jobIds = jobCategories?.map((jc) => jc.job_id) || [];
            if (jobIds.length > 0) {
                searchQuery = searchQuery.in('id', jobIds);
            } else {
                searchQuery = searchQuery.eq('id', '00000000-0000-0000-0000-000000000000');
            }
        }
    }

    if (type) {
        searchQuery = searchQuery.eq('employment_type', type);
    }

    if (remote === 'true') {
        searchQuery = searchQuery.eq('is_remote', true);
    }

    // ============================================================
    // APPLY SORTING
    // ============================================================

    if (sort === 'relevance') {
        searchQuery = searchQuery
            .order('is_featured', { ascending: false })
            .order('posted_at', { ascending: false });
    } else if (sort === 'latest') {
        searchQuery = searchQuery.order('posted_at', { ascending: false });
    } else if (sort === 'salary') {
        searchQuery = searchQuery.order('salary_max', { ascending: false, nullsFirst: false });
    } else {
        searchQuery = searchQuery
            .order('is_featured', { ascending: false })
            .order('posted_at', { ascending: false });
    }

    // ============================================================
    // APPLY PAGINATION
    // ============================================================

    searchQuery = searchQuery.range(from, to);

    // ============================================================
    // EXECUTE QUERY
    // ============================================================

    const { data: jobs, count, error } = await searchQuery;

    if (error) {
        console.error('❌ Search query error:', error);
        throw new Error('Failed to perform search');
    }

    const totalJobs = count || 0;
    const totalPages = Math.ceil(totalJobs / ITEMS_PER_PAGE);

    // ============================================================
    // GET ADDITIONAL STATS
    // ============================================================

    const { count: totalSearchResults } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`)
        .or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%,requirements.ilike.%${safeQuery}%`);

    const { data: companyJobs } = await supabase
        .from('jobs')
        .select('company_id')
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`)
        .or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%,requirements.ilike.%${safeQuery}%`)
        .limit(500);

    const uniqueCompanies = new Set(companyJobs?.map((j) => j.company_id).filter(Boolean) || []);

    // ============================================================
    // TRANSFORM JOBS FOR DISPLAY
    // ============================================================

    const transformedJobs = (jobs || []).map((job: any) => {
        const salaryMin = job.salary_min;
        const salaryMax = job.salary_max;
        const salaryCurrency = job.salary_currency || '$';
        const salaryType = job.salary_type;

        let salaryDisplay = 'Competitive';
        if (salaryMin && salaryMax) {
            salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()} - ${salaryCurrency}${salaryMax.toLocaleString()}`;
            if (salaryType) {
                salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
            }
        } else if (salaryMin) {
            salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()}+`;
            if (salaryType) {
                salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
            }
        } else if (salaryMax) {
            salaryDisplay = `Up to ${salaryCurrency}${salaryMax.toLocaleString()}`;
            if (salaryType) {
                salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
            }
        }

        return {
            id: job.id,
            title: job.title,
            slug: job.slug,
            company: job.companies?.name || 'Partner Company',
            companyLogo: job.companies?.logo_url || undefined,
            companyVerified: job.companies?.is_verified || false,
            location: job.location || 'Remote',
            salary: salaryDisplay,
            salaryMin: salaryMin || undefined,
            salaryMax: salaryMax || undefined,
            salaryCurrency: salaryCurrency,
            salaryType: salaryType,
            postedAt: job.posted_at,
            postedTime: formatPostedDate(job.posted_at),
            type: job.employment_type as 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance',
            category: ['AI Training'],
            isFeatured: job.is_featured || false,
            isRemote: job.is_remote || false,
            isUrgent: job.is_urgent || false,
            isWorldwide: job.is_worldwide || false,
            countries: job.countries || [],
            experienceLevel: undefined,
        };
    });

    // ============================================================
    // BUILD URL HELPER
    // ============================================================

    const buildUrl = (overrideParams: Record<string, string | undefined>) => {
        const urlParams = new URLSearchParams();

        urlParams.set('q', query);
        if (category) urlParams.set('category', category);
        if (type) urlParams.set('type', type);
        if (remote) urlParams.set('remote', remote);
        if (sort && sort !== 'relevance') urlParams.set('sort', sort);
        if (countryParam) urlParams.set('country', countryParam);

        Object.entries(overrideParams).forEach(([key, value]) => {
            if (value) urlParams.set(key, value);
            else urlParams.delete(key);
        });

        const queryString = urlParams.toString();
        return `/search?${queryString}`;
    };

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="border-b border-border/50 bg-muted/[0.05]">
                <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl lg:h-16 lg:w-16">
                                <Search className="h-8 w-8 text-primary" />
                            </div>

                            <div className="min-w-0">
                                <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                                    Search Results for &quot;{query}&quot;
                                </h1>
                                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    <span className="font-bold text-foreground">
                                        {totalSearchResults?.toLocaleString() || 0} opportunities found
                                    </span>
                                    <span className="text-border">•</span>
                                    <span>
                                        {effectiveCountryFlag} {effectiveCountryName} + 🌍 Worldwide
                                    </span>
                                    <span className="text-border">•</span>
                                    <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold">
                                        <Search className="h-3 w-3 mr-1" />
                                        Search results
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/jobs"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Browse all jobs
                        </Link>
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            <div className="border-b border-border/50 bg-card/50">
                <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
                        <StatBadge
                            icon={Briefcase}
                            label="Jobs Found"
                            value={totalSearchResults || 0}
                        />
                        <StatBadge
                            icon={Building2}
                            label="Companies"
                            value={uniqueCompanies.size}
                        />
                        <StatBadge
                            icon={Globe}
                            label="Remote Roles"
                            value={jobs?.filter((j: any) => j.is_remote).length || 0}
                        />
                        <StatBadge
                            icon={Sparkles}
                            label="Featured"
                            value={jobs?.filter((j: any) => j.is_featured).length || 0}
                        />
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
                <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8 xl:gap-10">
                    {/* Sidebar - Filters */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-6 space-y-4">
                            <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-primary" />
                                    <h3 className="text-sm font-black">Filters</h3>
                                </div>

                                <div className="space-y-4">
                                    {/* Search Query Display */}
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                                            Search Query
                                        </label>
                                        <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 border border-primary/20">
                                            <Search className="h-3.5 w-3.5 text-primary" />
                                            <span className="text-sm font-medium truncate">{query}</span>
                                        </div>
                                    </div>

                                    {/* Category Filter */}
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                                            Category
                                        </label>
                                        <select
                                            value={category}
                                            onChange={(e) => {
                                                const newCategory = e.target.value;
                                                window.location.href = buildUrl({ category: newCategory || undefined, page: '1' });
                                            }}
                                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                                        >
                                            <option value="">All Categories</option>
                                            <option value="ai-writing">✍️ AI Writing</option>
                                            <option value="ai-tech">💻 AI &amp; Tech</option>
                                            <option value="ai-training">🧠 AI Training</option>
                                            <option value="data-annotation">🏷️ Data Annotation</option>
                                            <option value="programming">⚡ Programming</option>
                                            <option value="machine-learning">🤖 Machine Learning</option>
                                        </select>
                                    </div>

                                    {/* Employment Type */}
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                                            Employment Type
                                        </label>
                                        <select
                                            value={type}
                                            onChange={(e) => {
                                                const newType = e.target.value;
                                                window.location.href = buildUrl({ type: newType || undefined, page: '1' });
                                            }}
                                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                                        >
                                            <option value="">All Types</option>
                                            <option value="contract">Contract</option>
                                            <option value="full-time">Full-Time</option>
                                            <option value="part-time">Part-Time</option>
                                            <option value="freelance">Freelance</option>
                                            <option value="one-time-gig">One-Time Gig</option>
                                        </select>
                                    </div>

                                    {/* Remote Filter */}
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            id="remote-filter"
                                            checked={remote === 'true'}
                                            onChange={(e) => {
                                                const newRemote = e.target.checked ? 'true' : '';
                                                window.location.href = buildUrl({ remote: newRemote || undefined, page: '1' });
                                            }}
                                            className="h-4 w-4 rounded border-border/60 text-primary focus:ring-primary/20"
                                        />
                                        <label htmlFor="remote-filter" className="text-sm font-medium cursor-pointer">
                                            Remote Only
                                        </label>
                                    </div>

                                    {/* Sort Options */}
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                                            Sort By
                                        </label>
                                        <select
                                            value={sort}
                                            onChange={(e) => {
                                                const newSort = e.target.value;
                                                window.location.href = buildUrl({ sort: newSort === 'relevance' ? undefined : newSort, page: '1' });
                                            }}
                                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                                        >
                                            <option value="relevance">Relevance</option>
                                            <option value="latest">Latest First</option>
                                            <option value="salary">Top Pay</option>
                                            <option value="featured">Featured First</option>
                                        </select>
                                    </div>
                                </div>

                                {(category || type || remote) && (
                                    <div className="mt-4 pt-4 border-t border-border/60">
                                        <div className="flex flex-wrap gap-2">
                                            {category && (
                                                <Badge variant="secondary" className="text-[10px] font-bold">
                                                    {category.replace('-', ' ')}
                                                    <button
                                                        onClick={() => window.location.href = buildUrl({ category: undefined, page: '1' })}
                                                        className="ml-1.5 hover:text-destructive"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                            {type && (
                                                <Badge variant="secondary" className="text-[10px] font-bold">
                                                    {type.replace('-', ' ')}
                                                    <button
                                                        onClick={() => window.location.href = buildUrl({ type: undefined, page: '1' })}
                                                        className="ml-1.5 hover:text-destructive"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                            {remote === 'true' && (
                                                <Badge variant="secondary" className="text-[10px] font-bold">
                                                    Remote
                                                    <button
                                                        onClick={() => window.location.href = buildUrl({ remote: undefined, page: '1' })}
                                                        className="ml-1.5 hover:text-destructive"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <Search className="h-4 w-4 text-blue-500" />
                                    <h4 className="text-sm font-black text-foreground">Search Tips</h4>
                                </div>
                                <ul className="space-y-2 text-xs text-muted-foreground">
                                    <li className="flex items-start gap-2">
                                        <span className="text-blue-500 mt-0.5">•</span>
                                        <span>Use specific keywords like &quot;Python&quot; or &quot;Data Annotation&quot;</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-blue-500 mt-0.5">•</span>
                                        <span>Filter by country to see eligible opportunities</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-blue-500 mt-0.5">•</span>
                                        <span>Sort by &quot;Top Pay&quot; for highest paying roles</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="min-w-0">
                        {/* Mobile Filter Toggle */}
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/jobs${category ? `?category=${category}` : ''}${type ? `${category ? '&' : '?'}type=${type}` : ''}`}
                                >
                                    <Button variant="outline" size="sm" className="h-9 text-xs font-bold">
                                        <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                                        Browse Jobs
                                    </Button>
                                </Link>
                                {(category || type || remote === 'true') && (
                                    <Badge variant="secondary" className="text-[10px] font-bold">
                                        Filters active
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <span className="font-bold text-foreground">{totalJobs}</span>
                                jobs found
                            </div>
                        </div>

                        {/* Sort Options - Mobile */}
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
                            <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1">
                                {[
                                    ['relevance', 'Relevant'],
                                    ['latest', 'Latest'],
                                    ['salary', 'Top Pay'],
                                ].map(([value, label]) => {
                                    const isActive = sort === value;
                                    return (
                                        <Link
                                            key={value}
                                            href={buildUrl({ sort: value === 'relevance' ? undefined : value, page: '1' })}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${isActive
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                                }`}
                                        >
                                            {label}
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="hidden text-sm text-muted-foreground lg:block">
                                Showing <span className="font-bold text-foreground">{Math.min(totalJobs, ITEMS_PER_PAGE)}</span> of{' '}
                                <span className="font-bold text-foreground">{totalJobs.toLocaleString()}</span> search results
                            </div>
                        </div>

                        <div className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20 lg:hidden">
                            <Search className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">{query}</span>
                            <Link
                                href="/jobs"
                                className="ml-auto text-xs font-bold text-primary hover:underline"
                            >
                                Clear search
                            </Link>
                        </div>

                        {/* Jobs Grid */}
                        <Suspense fallback={<SearchSkeleton />}>
                            {transformedJobs.length > 0 ? (
                                <div className="space-y-3.5 lg:space-y-4">
                                    {transformedJobs.map((job) => (
                                        <JobCard
                                            key={job.id}
                                            job={job}
                                            viewMode="list"
                                            className="shadow-sm lg:rounded-2xl lg:shadow-[0_8px_30px_rgba(0,0,0,0.035)] lg:transition-all lg:hover:-translate-y-0.5 lg:hover:shadow-lg"
                                            showSave={true}
                                            showEligibility={true}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">
                                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
                                        <Search className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 className="text-lg font-black text-foreground">No results found</h3>
                                    <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                                        We couldn&apos;t find any AI jobs matching &quot;{query}&quot;
                                        {effectiveCountry && ` in ${effectiveCountryName}`}.
                                        Try adjusting your search terms or filters.
                                    </p>
                                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                                        <Link href="/jobs/worldwide">
                                            <Button variant="outline" className="rounded-xl text-sm font-bold">
                                                <Globe className="mr-2 h-4 w-4" />
                                                Browse Worldwide
                                            </Button>
                                        </Link>
                                        <Link href="/jobs">
                                            <Button className="rounded-xl text-sm font-bold">
                                                Browse All Jobs
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </Suspense>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-8 flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-muted-foreground">
                                    Showing{' '}
                                    <span className="font-bold text-foreground">
                                        {Math.min((page - 1) * ITEMS_PER_PAGE + 1, totalJobs)}&ndash;
                                        {Math.min(page * ITEMS_PER_PAGE, totalJobs)}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-bold text-foreground">{totalJobs.toLocaleString()}</span>{' '}
                                    search results
                                </p>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={buildUrl({ page: String(Math.max(1, page - 1)) })}
                                        className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${page <= 1
                                                ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                                                : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                                            }`}
                                    >
                                        Previous                                    </Link>

                                    {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                                        let pageNumber: number;
                                        if (totalPages <= 5) {
                                            pageNumber = index + 1;
                                        } else if (page <= 3) {
                                            pageNumber = index + 1;
                                        } else if (page >= totalPages - 2) {
                                            pageNumber = totalPages - 4 + index;
                                        } else {
                                            pageNumber = page - 2 + index;
                                        }

                                        return (
                                            <Link
                                                key={pageNumber}
                                                href={buildUrl({ page: String(pageNumber) })}
                                                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-black transition-all ${page === pageNumber
                                                        ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                                                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                                                    }`}
                                            >
                                                {pageNumber}
                                            </Link>
                                        );
                                    })}

                                    <Link
                                        href={buildUrl({ page: String(Math.min(totalPages, page + 1)) })}
                                        className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${page >= totalPages
                                                ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                                                : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                                            }`}
                                    >
                                        Next
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// ✅ MAIN EXPORT WITH ERROR BOUNDARY
// ============================================================

export default function SearchPage({ searchParams }: SearchPageProps) {
    return (
        <ErrorBoundary
            variant="hero"
            showReport={true}
            onError={(error, errorInfo) => {
                console.error('Search page error:', error);
                if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
                    // Send to error tracking
                }
            }}
            onReset={() => {
                window.location.reload();
            }}
        >
            <Suspense fallback={
                <div className="min-h-screen bg-background">
                    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
                        <Skeleton className="h-12 w-64 mb-4" />
                        <Skeleton className="h-4 w-48 mb-8" />
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Skeleton key={i} className="h-32 rounded-2xl" />
                            ))}
                        </div>
                    </div>
                </div>
            }>
                <SearchResults searchParams={searchParams} />
            </Suspense>
        </ErrorBoundary>
    );
}