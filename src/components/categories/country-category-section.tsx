import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface CategoryWithCount {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    count: number;
}

interface CountryCategorySectionProps {
    className?: string;
    children?: React.ReactNode;
    categories: CategoryWithCount[];
    countryName: string;
    countrySlug: string;
    showViewAll?: boolean;
}

export const CountryCategorySection: React.FC<CountryCategorySectionProps> = ({
    className = '',
    children,
    categories,
    countryName,
    countrySlug,
    showViewAll = true,
    ...props
}) => {
    const visibleCategories = categories.slice(0, 6);

    return (
        <div className={className} {...props}>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black lg:text-base">
                    Categories in {countryName}
                </h3>
                {showViewAll && (
                    <Link
                        href={`/categories/${countrySlug}`}
                        className="group inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                    >
                        View all
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {visibleCategories.map((category) => (
                    <Link
                        key={category.id}
                        href={`/jobs/country/${countrySlug}/${category.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 py-1.5 text-xs font-bold transition-all hover:border-primary/30 hover:bg-primary/5 lg:px-3.5 lg:py-2"
                    >
                        <span className="text-sm">{category.icon || '📋'}</span>
                        <span>{category.name}</span>
                        {category.count > 0 && (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                {category.count}
                            </span>
                        )}
                    </Link>
                ))}
            </div>

            {children}
        </div>
    );
};

export default CountryCategorySection;