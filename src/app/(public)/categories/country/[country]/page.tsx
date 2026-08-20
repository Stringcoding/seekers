import { createClient } from '@/lib/supabase/server';
import { getCountryBySlug, getCountryName, getCountryFlag, getCountrySlug } from '@/lib/utils/country';
import { getCountryCategoryStats } from '@/lib/actions/stats/get-country-category-stats';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import {
    MapPin,
    Globe,
    ArrowLeft,
    Layers,
    ChevronRight,
    Sparkles,
    Briefcase,
    Building2,
    Zap,
    TrendingUp,
    Star
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Metadata } from 'next';

// ============================================================
// TYPES
// ============================================================

interface CategoriesPageProps {
    params: Promise<{
        country: string;
    }>;
    searchParams?: Promise<{
        page?: string;
    }>;
}

interface CategoryWithCount {
    category_id: string;
    category_name: string;
    category_slug: string;
    job_count: number;
    icon?: string | null;
    is_featured?: boolean;
    description?: string;
}

// ============================================================
// METADATA GENERATION
// ============================================================

export async function generateMetadata({ params }: CategoriesPageProps): Promise<Metadata> {
    const { country } = await params;
    const countryObj = getCountryBySlug(country);

    if (!countryObj) {
        return {
            title: 'Country Not Found | AI Seeker',
            description: 'The requested country could not be found.',
        };
    }

    const countryName = countryObj.name;
    const countryFlag = countryObj.flag;

    return {
        title: `${countryFlag} AI Job Categories in ${countryName} | AI Seeker`,
        description: `Browse AI job categories available in ${countryName}. Find AI training, data annotation, writing, programming, and more opportunities in ${countryName}.`,
        keywords: [
            `${countryName} AI jobs`,
            `AI categories ${countryName}`,
            `AI training ${countryName}`,
            `data annotation ${countryName}`,
            `AI writing jobs ${countryName}`,
            `machine learning jobs ${countryName}`,
            `prompt engineering ${countryName}`,
        ],
        openGraph: {
            title: `${countryFlag} AI Job Categories in ${countryName}`,
            description: `Browse AI job categories available in ${countryName}. Find AI training, data annotation, writing, and programming opportunities.`,
            url: `https://aiseeker.com/categories/${country}`,
            type: 'website',
            images: [
                {
                    url: '/Seekers.jpg',
                    width: 1200,
                    height: 630,
                    alt: `AI Job Categories in ${countryName}`,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${countryFlag} AI Job Categories in ${countryName}`,
            description: `Browse AI job categories available in ${countryName}. Find AI training, data annotation, writing, and programming opportunities.`,
            images: ['/Seekers.jpg'],
        },
        alternates: {
            canonical: `https://aiseeker.com/categories/${country}`,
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
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border/60 bg-card p-6">
                        <Skeleton className="h-12 w-12 rounded-xl mx-auto" />
                        <Skeleton className="mt-3 h-5 w-3/4 mx-auto" />
                        <Skeleton className="mt-1.5 h-4 w-1/2 mx-auto" />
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

function CategoryCard({
    category,
    countryCode,
    countrySlug
}: {
    category: CategoryWithCount;
    countryCode: string;
    countrySlug: string;
}) {
    const iconMap: Record<string, string> = {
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
    };

    const icon = category.icon || iconMap[category.category_slug] || '📋';
    const isPopular = category.job_count > 0 && category.is_featured !== false;
    const jobCount = category.job_count || 0;

    return (
        <Link
            href={`/jobs/country/${countrySlug}?category=${category.category_slug}`}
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
                    {category.category_name}
                </h3>

                {/* Job Count */}
                <div className="mt-1.5 flex items-center justify-center gap-2">
                    <Badge
                        variant={jobCount > 0 ? "default" : "secondary"}
                        className={cn(
                            "text-[10px] font-bold",
                            jobCount > 0
                                ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                                : "bg-muted/50 text-muted-foreground border-border/50"
                        )}
                    >
                        {jobCount > 0 ? `${jobCount} jobs` : 'No jobs'}
                    </Badge>
                    {isPopular && jobCount > 0 && (
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px] font-bold">
                            <Star className="h-3 w-3 mr-0.5 fill-amber-500" />
                            Popular
                        </Badge>
                    )}
                </div>

                {/* Description (if available) */}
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
    countryCode,
    countrySlug,
    emptyMessage
}: {
    title: string;
    icon: React.ReactNode;
    categories: CategoryWithCount[];
    countryCode: string;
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
                        key={category.category_id}
                        category={category}
                        countryCode={countryCode}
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

export default async function CategoriesPage({
    params,
}: CategoriesPageProps) {
    const { country } = await params;

    // ============================================================
    // Validate country
    // ============================================================

    const countryObj = getCountryBySlug(country);

    if (!countryObj) {
        notFound();
    }

    const countryCode = countryObj.code;
    const countryName = countryObj.name;
    const countryFlag = countryObj.flag;
    const countrySlug = getCountrySlug(countryCode);

    const supabase = await createClient();

    // ============================================================
    // Get category stats for this country
    // ============================================================

    const categoryStats = await getCountryCategoryStats(countryCode);

    // ============================================================
    // Get additional category metadata (icons, descriptions)
    // ============================================================

    const { data: categoryMetadata } = await supabase
        .from('categories')
        .select('id, name, slug, icon, is_featured, description')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true });

    // ============================================================
    // Merge stats with metadata
    // ============================================================

    const metadataMap = new Map(
        categoryMetadata?.map((cat) => [
            cat.id,
            {
                icon: cat.icon,
                is_featured: cat.is_featured,
                description: cat.description,
                name: cat.name,
                slug: cat.slug,
            },
        ]) || []
    );

    const categoriesWithMeta: CategoryWithCount[] = categoryStats.map((stat) => {
        const meta = metadataMap.get(stat.category_id);
        return {
            ...stat,
            icon: meta?.icon || null,
            is_featured: meta?.is_featured || false,
            description: meta?.description || undefined,
            category_name: meta?.name || stat.category_name,
            category_slug: meta?.slug || stat.category_slug,
        };
    });

    // ============================================================
    // Split into sections
    // ============================================================

    const featuredCategories = categoriesWithMeta
        .filter((c) => c.is_featured && c.job_count > 0)
        .sort((a, b) => b.job_count - a.job_count);

    const popularCategories = categoriesWithMeta
        .filter((c) => !c.is_featured && c.job_count > 0)
        .sort((a, b) => b.job_count - a.job_count);

    const emptyCategories = categoriesWithMeta
        .filter((c) => c.job_count === 0)
        .sort((a, b) => a.category_name.localeCompare(b.category_name));

    const totalJobs = categoriesWithMeta.reduce((sum, c) => sum + c.job_count, 0);

    // ============================================================
    // Get quick stats
    // ============================================================

    const { count: totalCompanies } = await supabase
        .from('jobs')
        .select('company_id', { count: 'exact', head: true })
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    const uniqueCompanies = new Set();

    // Get job count by type
    const { data: typeData } = await supabase
        .from('jobs')
        .select('employment_type')
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    const typeCounts: Record<string, number> = {};
    typeData?.forEach((job) => {
        if (job.employment_type) {
            typeCounts[job.employment_type] = (typeCounts[job.employment_type] || 0) + 1;
        }
    });

    const hasJobs = totalJobs > 0;

    // ============================================================
    // Render
    // ============================================================

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="border-b border-border/50 bg-muted/[0.08]">
                <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
                    {/* Back Button */}
                    <Link
                        href="/categories"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors mb-4"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        All Categories
                    </Link>

                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl lg:h-16 lg:w-16">
                            {countryFlag}
                        </div>

                        <div className="min-w-0">
                            <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                                AI Job Categories in {countryName}
                            </h1>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                <span className="font-bold text-foreground">
                                    {totalJobs.toLocaleString()} jobs
                                </span>
                                <span className="text-border">•</span>
                                <span>
                                    {categoriesWithMeta.filter((c) => c.job_count > 0).length} active categories
                                </span>
                                {totalJobs > 0 && (
                                    <span className="text-border">•</span>
                                )}
                                {totalJobs > 0 && (
                                    <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary text-[10px] font-bold">
                                        Live
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            <div className="border-b border-border/50 bg-card/50">
                <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
                        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background px-3 py-2.5">
                            <Briefcase className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{totalJobs}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Total Jobs</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background px-3 py-2.5">
                            <Layers className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{categoriesWithMeta.filter(c => c.job_count > 0).length}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Categories</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background px-3 py-2.5">
                            <Building2 className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{uniqueCompanies.size}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Companies</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background px-3 py-2.5">
                            <Globe className="h-4 w-4 text-primary" />
                            <div>
                                <div className="text-sm font-black">{typeCounts['remote'] || 0}</div>
                                <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Remote Jobs</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
                <Suspense fallback={<CategoriesSkeleton />}>
                    {hasJobs ? (
                        <div className="space-y-10">
                            {/* Featured Categories */}
                            {featuredCategories.length > 0 && (
                                <CategorySection
                                    title="Featured Categories"
                                    icon={<Star className="h-4 w-4 fill-current" />}
                                    categories={featuredCategories}
                                    countryCode={countryCode}
                                    countrySlug={countrySlug}
                                />
                            )}

                            {/* Popular Categories */}
                            {popularCategories.length > 0 && (
                                <CategorySection
                                    title="Popular Categories"
                                    icon={<TrendingUp className="h-4 w-4" />}
                                    categories={popularCategories}
                                    countryCode={countryCode}
                                    countrySlug={countrySlug}
                                />
                            )}

                            {/* Empty Categories */}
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
                                                key={category.category_id}
                                                className="rounded-xl border border-border/40 bg-background/50 p-4 opacity-60"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">
                                                        {category.icon || '📋'}
                                                    </span>
                                                    <div>
                                                        <div className="text-sm font-bold text-muted-foreground">
                                                            {category.category_name}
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

                            {/* All Categories Grid (compact view) */}
                            <div className="border-t border-border/50 pt-6">
                                <details className="group">
                                    <summary className="flex cursor-pointer items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                                        <Layers className="h-4 w-4" />
                                        View all {categoriesWithMeta.length} categories
                                        <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
                                    </summary>
                                    <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                        {categoriesWithMeta.map((category) => (
                                            <Link
                                                key={category.category_id}
                                                href={`/jobs/country/${countrySlug}?category=${category.category_slug}`}
                                                className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 px-3 py-2 text-xs font-medium transition-all hover:border-primary/30 hover:bg-primary/5"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <span>{category.icon || '📋'}</span>
                                                    <span>{category.category_name}</span>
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
                        // Empty State
                        <div className="rounded-2xl border border-border/60 bg-card p-12 text-center lg:p-16">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-4xl">
                                {countryFlag}
                            </div>
                            <h3 className="text-lg font-black text-foreground">No categories with jobs in {countryName}</h3>
                            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                                We couldn&apos;t find any AI job categories with available positions in {countryName} right now.
                                Check back later or browse worldwide opportunities.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <Link href={`/jobs/country/${countrySlug}`}>
                                    <Button variant="outline" className="rounded-xl text-sm font-bold">
                                        <MapPin className="mr-2 h-4 w-4" />
                                        Browse all jobs in {countryName}
                                    </Button>
                                </Link>
                                <Link href="/jobs/worldwide">
                                    <Button className="rounded-xl text-sm font-bold">
                                        <Globe className="mr-2 h-4 w-4" />
                                        Browse Worldwide
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </Suspense>
            </div>
        </div>
    );
}