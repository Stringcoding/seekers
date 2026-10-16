// src/app/(public)/categories/page.tsx

import { createClient } from '@/lib/supabase/server';
import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import { getCountryName, getCountryFlag, getCountrySlug } from '@/lib/utils/country';
import { CountrySelector } from '@/components/country/country-selector';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { ComingSoonWrapper } from '@/components/shared/coming-soon';

// CHANGED: SEO resolver + SITE_URL
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';

import {
    Brain,
    PenTool,
    Code,
    Globe,
    MapPin,
    Briefcase,
    Building2,
    Sparkles,
    TrendingUp,
    Star,
    Hash,
    ChevronRight,
    Layers,
    ArrowRight,
    Award,
    Users,
    Zap,
    Clock,
    Filter,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { headers } from 'next/headers';

// ============================================================
// TYPES
// ============================================================

interface CategoryWithCount {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    description: string | null;
    is_featured: boolean;
    job_count: number;
    featured_count: number;
    remote_count: number;
    urgent_count: number;
    companies: number;
    avg_salary: number;
}

interface CategoryGroup {
    name: string;
    icon: string;
    categories: CategoryWithCount[];
}

// ============================================================
// HELPERS
// ============================================================

const CATEGORY_ICON_MAP: Record<string, string> = {
    'ai-writing': '✍️',
    'ai-tech': '💻',
    'ai-training': '🧠',
    'data-annotation': '🏷️',
    'programming': '⚡',
    'machine-learning': '🤖',
    'prompt-engineering': '🎯',
    'translation': '🌐',
    'linguistics': '📚',
    'voice-recording': '🎙️',
    'speech-collection': '🗣️',
    'coding': '💻',
    'cybersecurity': '🔒',
    'computer-vision': '👁️',
    'healthcare': '🏥',
    'mathematics': '📐',
    'physics': '⚛️',
    'chemistry': '🧪',
    'legal': '⚖️',
    'finance': '💰',
    'education': '📖',
    'customer-support': '🎧',
    'ai-safety': '🛡️',
    'general': '📋',
    'stem': '🔬',
    'languages': '🗣️',
    'software-engineering': '🖥️',
    'business': '📊',
    'general-ai': '🧠',
};

const getCategoryIcon = (slug: string, customIcon?: string | null): string => {
    if (customIcon) return customIcon;
    return CATEGORY_ICON_MAP[slug] || '📋';
};

const getCategoryEmoji = (slug: string, customIcon?: string | null): string => {
    return getCategoryIcon(slug, customIcon);
};

// ============================================================
// METADATA
// ============================================================
//
// CHANGED: replaced the static `metadata` export with an async
// `generateMetadata` that reads from the SEO admin system. This
// allows per-page overrides in /admin/seo/pages to apply to the
// /categories route. Content-derived metadata is the fallback.

export async function generateMetadata(): Promise<Metadata> {
    const resolved = await resolveMetadata({
        path: '/categories',
        contentMetadata: {
            title: 'AI Job Categories',
            description:
                'Browse AI training, data annotation, and machine learning jobs by category. Find opportunities in AI Writing, Programming, Data Annotation, and more.',
        },
    });

    return {
        title: resolved.title ?? 'AI Job Categories',
        description: resolved.description ?? undefined,
        alternates: {
            canonical: resolved.canonical ?? `${SITE_URL}/categories`,
        },
        robots: {
            index: resolved.robotsIndex,
            follow: resolved.robotsFollow,
        },
        openGraph: {
            title: resolved.ogTitle ?? resolved.title ?? undefined,
            description:
                resolved.ogDescription ?? resolved.description ?? undefined,
            url: resolved.canonical ?? `${SITE_URL}/categories`,
            type: 'website',
            ...(resolved.ogImage
                ? {
                      images: [
                          {
                              url: resolved.ogImage,
                              width: 1200,
                              height: 630,
                              alt: 'AI Job Categories',
                          },
                      ],
                  }
                : {}),
        },
        twitter: {
            card: 'summary_large_image',
            title: resolved.ogTitle ?? resolved.title ?? undefined,
            description:
                resolved.ogDescription ?? resolved.description ?? undefined,
            ...(resolved.ogImage ? { images: [resolved.ogImage] } : {}),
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

function CategoriesSkeleton() {
    return (
        <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border/60 bg-card p-6">
                        <Skeleton className="h-12 w-12 rounded-xl mx-auto" />
                        <Skeleton className="mt-3 h-5 w-3/4 mx-auto" />
                        <Skeleton className="mt-1.5 h-4 w-1/2 mx-auto" />
                        <div className="mt-4 flex justify-center gap-2">
                            <Skeleton className="h-5 w-12 rounded-full" />
                            <Skeleton className="h-5 w-12 rounded-full" />
                        </div>
                        <Skeleton className="mt-4 h-9 w-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// ============================================================
// CATEGORY CARD COMPONENT
// ============================================================

function CategoryCard({ category, countrySlug }: { category: CategoryWithCount; countrySlug: string }) {
    const icon = getCategoryEmoji(category.slug, category.icon);
    const hasJobs = category.job_count > 0;
    const isPopular = category.is_featured && hasJobs;

    return (
        <Link
            href={`/categories/${category.slug}`}
            className="group block"
        >
            <div className="relative h-full rounded-2xl border border-border/60 bg-card p-6 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
                {/* Accent line */}
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-primary opacity-0 transition-opacity group-hover:opacity-100" />

                {/* Icon */}
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-3xl transition-all duration-200 group-hover:scale-110 group-hover:bg-primary/20">
                    {icon}
                </div>

                {/* Name */}
                <h3 className="mt-3 text-center text-sm font-black leading-tight text-foreground group-hover:text-primary transition-colors">
                    {category.name}
                </h3>

                {/* Stats */}
                <div className="mt-2 flex items-center justify-center gap-2">
                    <Badge
                        variant={hasJobs ? "default" : "secondary"}
                        className={cn(
                            "text-[10px] font-bold",
                            hasJobs
                                ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                                : "bg-muted/50 text-muted-foreground border-border/50"
                        )}
                    >
                        {hasJobs ? `${category.job_count} jobs` : 'No jobs'}
                    </Badge>
                    {category.remote_count > 0 && (
                        <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] font-bold">
                            🌍 {category.remote_count}
                        </Badge>
                    )}
                    {isPopular && (
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px] font-bold">
                            <Star className="h-3 w-3 mr-0.5 fill-amber-500" />
                            Popular
                        </Badge>
                    )}
                </div>

                {/* Description */}
                {category.description && (
                    <p className="mt-2 text-center text-xs text-muted-foreground line-clamp-2">
                        {category.description}
                    </p>
                )}

                {/* View button */}
                <div className="mt-4 flex items-center justify-center">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-primary opacity-0 transition-all group-hover:opacity-100">
                        View jobs
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}

// ============================================================
// CATEGORY SECTION COMPONENT
// ============================================================

function CategorySection({
    title,
    icon,
    categories,
    countrySlug,
    emptyMessage
}: {
    title: string;
    icon: React.ReactNode;
    categories: CategoryWithCount[];
    countrySlug: string;
    emptyMessage?: string;
}) {
    if (categories.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {icon}
                </div>
                <h2 className="text-lg font-black tracking-tight">{title}</h2>
                <Badge className="ml-2 rounded-lg border-primary/15 bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary">
                    {categories.length}
                </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {categories.map((category) => (
                    <CategoryCard
                        key={category.id}
                        category={category}
                        countrySlug={countrySlug}
                    />
                ))}
            </div>
        </div>
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

async function CategoriesContent() {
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

    // ============================================================
    // FETCH CATEGORIES WITH COUNTRY-AWARE COUNTS
    // ============================================================

    const { data: categories, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name, slug, icon, description, is_featured, sort_order')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true });

    if (categoriesError) {
        console.error('❌ Error fetching categories:', categoriesError);
        throw new Error('Failed to load categories');
    }

    const { data: activeJobs } = await supabase
        .from('jobs')
        .select('id, company_id, is_remote, is_featured, is_urgent, salary_max')
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${userCountry}},is_worldwide.eq.true`);

    const activeJobIds = new Set(activeJobs?.map((j) => j.id) || []);
    const companyIds = new Set(activeJobs?.map((j) => j.company_id).filter(Boolean) || []);

    const { data: jobCategories } = await supabase
        .from('job_categories')
        .select('job_id, category_id');

    const categoryCounts: Record<string, {
        total: number;
        featured: number;
        remote: number;
        urgent: number;
        salaries: number[];
        companies: Set<string>;
    }> = {};

    categories?.forEach((cat) => {
        categoryCounts[cat.id] = {
            total: 0,
            featured: 0,
            remote: 0,
            urgent: 0,
            salaries: [],
            companies: new Set(),
        };
    });

    jobCategories?.forEach((item) => {
        if (activeJobIds.has(item.job_id)) {
            const job = activeJobs?.find((j) => j.id === item.job_id);
            if (job) {
                const counts = categoryCounts[item.category_id];
                if (counts) {
                    counts.total += 1;
                    if (job.is_featured) counts.featured += 1;
                    if (job.is_remote) counts.remote += 1;
                    if (job.is_urgent) counts.urgent += 1;
                    if (job.salary_max) counts.salaries.push(job.salary_max);
                    if (job.company_id) counts.companies.add(job.company_id);
                }
            }
        }
    });

    const categoriesWithCounts: CategoryWithCount[] = (categories || []).map((cat) => {
        const counts = categoryCounts[cat.id] || { total: 0, featured: 0, remote: 0, urgent: 0, salaries: [], companies: new Set() };
        const salaries = counts.salaries;
        const avgSalary = salaries.length > 0
            ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
            : 0;

        return {
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            icon: cat.icon,
            description: cat.description,
            is_featured: cat.is_featured || false,
            job_count: counts.total,
            featured_count: counts.featured,
            remote_count: counts.remote,
            urgent_count: counts.urgent,
            companies: counts.companies.size,
            avg_salary: avgSalary,
        };
    });

    const featuredCategories = categoriesWithCounts
        .filter((c) => c.is_featured && c.job_count > 0)
        .sort((a, b) => b.job_count - a.job_count);

    const popularCategories = categoriesWithCounts
        .filter((c) => !c.is_featured && c.job_count > 0)
        .sort((a, b) => b.job_count - a.job_count);

    const emptyCategories = categoriesWithCounts
        .filter((c) => c.job_count === 0)
        .sort((a, b) => a.name.localeCompare(b.name));

    const totalJobs = categoriesWithCounts.reduce((sum, c) => sum + c.job_count, 0);
    const totalCategories = categoriesWithCounts.length;
    const activeCategories = categoriesWithCounts.filter((c) => c.job_count > 0).length;

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="border-b border-border/50 bg-muted/[0.05]">
                <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl lg:h-16 lg:w-16">
                                <Layers className="h-8 w-8 text-primary" />
                            </div>

                            <div className="min-w-0">
                                <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                                    AI Job Categories
                                </h1>
                                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    <span className="font-bold text-foreground">
                                        {totalJobs.toLocaleString()} jobs
                                    </span>
                                    <span className="text-border">•</span>
                                    <span>
                                        {activeCategories} active categories
                                    </span>
                                    <span className="text-border">•</span>
                                    <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold">
                                        {userCountryFlag} {userCountryName}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <div className="hidden lg:flex lg:items-center lg:gap-3">
                            <span className="text-xs font-medium text-muted-foreground">Browse by:</span>
                            <CountrySelector variant="default" />
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 lg:hidden">
                        <span className="text-xs font-medium text-muted-foreground">Browse by:</span>
                        <CountrySelector variant="compact" />
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            <div className="border-b border-border/50 bg-card/50">
                <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
                        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
                            <Briefcase className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{totalJobs.toLocaleString()}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Total Jobs</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
                            <Layers className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{activeCategories}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Categories</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
                            <Building2 className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{companyIds.size}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Companies</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2">
                            <Globe className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">
                                    {categoriesWithCounts.reduce((sum, c) => sum + c.remote_count, 0)}
                                </div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Remote Jobs</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
                <Suspense fallback={<CategoriesSkeleton />}>
                    {categoriesWithCounts.length > 0 ? (
                        <div className="space-y-10">
                            {featuredCategories.length > 0 && (
                                <CategorySection
                                    title="Featured Categories"
                                    icon={<Star className="h-4 w-4 fill-current" />}
                                    categories={featuredCategories}
                                    countrySlug={userCountrySlug}
                                />
                            )}

                            {popularCategories.length > 0 && (
                                <CategorySection
                                    title="Popular Categories"
                                    icon={<TrendingUp className="h-4 w-4" />}
                                    categories={popularCategories}
                                    countrySlug={userCountrySlug}
                                />
                            )}

                            {emptyCategories.length > 0 && (
                                <div className="rounded-2xl border border-border/60 bg-muted/[0.04] p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                            <Layers className="h-4 w-4" />
                                        </div>
                                        <h3 className="text-sm font-black text-muted-foreground">
                                            No Jobs Yet
                                        </h3>
                                        <Badge variant="outline" className="text-[10px] font-bold text-muted-foreground border-border/50">
                                            Coming soon
                                        </Badge>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {emptyCategories.slice(0, 8).map((category) => (
                                            <div
                                                key={category.id}
                                                className="rounded-xl border border-border/40 bg-background/50 p-4 opacity-60"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">
                                                        {getCategoryEmoji(category.slug, category.icon)}
                                                    </span>
                                                    <div>
                                                        <div className="text-sm font-bold text-muted-foreground">
                                                            {category.name}
                                                        </div>
                                                        <div className="text-[10px] text-muted-foreground">
                                                            No jobs yet
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {emptyCategories.length > 8 && (
                                        <p className="mt-3 text-xs text-muted-foreground text-center">
                                            +{emptyCategories.length - 8} more categories
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="border-t border-border/50 pt-6">
                                <details className="group">
                                    <summary className="flex cursor-pointer items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                                        <Layers className="h-4 w-4" />
                                        View all {totalCategories} categories
                                        <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
                                    </summary>
                                    <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                        {categoriesWithCounts.map((category) => (
                                            <Link
                                                key={category.id}
                                                href={`/categories/${category.slug}`}
                                                className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 px-3 py-2 text-xs font-medium transition-all hover:border-primary/30 hover:bg-primary/5"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <span>{getCategoryEmoji(category.slug, category.icon)}</span>
                                                    <span>{category.name}</span>
                                                </span>
                                                <Badge
                                                    variant={category.job_count > 0 ? "default" : "secondary"}
                                                    className="text-[9px] font-bold px-1.5 py-0"
                                                >
                                                    {category.job_count}
                                                </Badge>
                                            </Link>
                                        ))}
                                    </div>
                                </details>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
                                <Layers className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="text-lg font-black text-foreground">No categories found</h3>
                            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                                We couldnott find any categories with available positions right now.
                                Check back later or browse all jobs.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <Link href="/jobs">
                                    <Button className="rounded-xl text-sm font-bold">
                                        <Briefcase className="mr-2 h-4 w-4" />
                                        Browse All Jobs
                                    </Button>
                                </Link>
                                <Link href="/jobs/worldwide">
                                    <Button variant="outline" className="rounded-xl text-sm font-bold">
                                        <Globe className="mr-2 h-4 w-4" />
                                        Worldwide Jobs
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </Suspense>
            </div>

            {/* Why Categories Section */}
            <section className="border-t border-border/50 bg-muted/[0.08]">
                <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">
                    <h2 className="text-center text-2xl font-black tracking-tight mb-8">
                        Browse by Category
                    </h2>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                icon: <Brain className="h-6 w-6" />,
                                title: 'AI Training',
                                description: 'Train and evaluate AI models across various domains.',
                            },
                            {
                                icon: <PenTool className="h-6 w-6" />,
                                title: 'AI Writing',
                                description: 'Content creation, copywriting, and prompt engineering.',
                            },
                            {
                                icon: <Hash className="h-6 w-6" />,
                                title: 'Data Annotation',
                                description: 'Labeling, RLHF, and quality auditing for AI systems.',
                            },
                            {
                                icon: <Code className="h-6 w-6" />,
                                title: 'Programming',
                                description: 'Software development, code review, and ML engineering.',
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-border/60 bg-card p-6 text-center"
                            >
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    {item.icon}
                                </div>
                                <h3 className="mt-3 text-sm font-black">{item.title}</h3>
                                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default async function CategoriesPage() {
    return (
        <ComingSoonWrapper pageKey="categories">
            <CategoriesContent />
        </ComingSoonWrapper>
    );
}
