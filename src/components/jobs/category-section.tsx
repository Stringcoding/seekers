'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PenTool,
  Languages,
  Rocket,
  Code,
  Target,
  Sparkles,
  Globe,
  BookOpen,
  Shield,
  Heart,
  DollarSign,
  Scale,
  Star,
  ArrowRight,
  Grid,
  Search,
  X,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Flexible types for UI configuration without rigid backend bindings
interface Category {
  id: string;
  slug: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  glowColor: string;
  accentColor: string;
  jobCount: number;
  isPopular?: boolean;
  isNew?: boolean;
}

interface CategorySectionProps {
  title?: string;
  subtitle?: string;
  className?: string;
  limit?: number;
  showSearch?: boolean;
  showViewAll?: boolean;
  variant?: 'grid' | 'list' | 'compact';
  onCategorySelect?: (category: any) => void;
}

// Glassmorphic Category Data
const MOCK_CATEGORIES: Category[] = [
  {
    id: '1',
    slug: 'writing',
    name: 'Writing & AI Content',
    icon: <PenTool className="h-5 w-5" />,
    description: 'AI content generation, copywriting, and prompt tuning',
    glowColor: 'rgba(168, 85, 247, 0.15)',
    accentColor: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
    jobCount: 98,
    isPopular: true,
  },
  {
    id: '2',
    slug: 'languages',
    name: 'Multilingual & Translation',
    icon: <Languages className="h-5 w-5" />,
    description: 'Multilingual model training and localization tasks',
    glowColor: 'rgba(59, 130, 246, 0.15)',
    accentColor: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    jobCount: 123,
    isPopular: true,
  },
  {
    id: '3',
    slug: 'stem',
    name: 'STEM & Research',
    icon: <Rocket className="h-5 w-5" />,
    description: 'Advanced science, math, and technical validation',
    glowColor: 'rgba(16, 185, 129, 0.15)',
    accentColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    jobCount: 189,
    isPopular: true,
  },
  {
    id: '4',
    slug: 'programming',
    name: 'Software & Code AI',
    icon: <Code className="h-5 w-5" />,
    description: 'Code annotation, debugging, and synthetic data generation',
    glowColor: 'rgba(249, 115, 22, 0.15)',
    accentColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    jobCount: 156,
    isPopular: true,
  },
  {
    id: '5',
    slug: 'data-annotation',
    name: 'Data Annotation',
    icon: <Target className="h-5 w-5" />,
    description: 'Precision tagging, bounding box, and RLHF feedback',
    glowColor: 'rgba(6, 182, 212, 0.15)',
    accentColor: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    jobCount: 345,
    isPopular: true,
  },
  {
    id: '6',
    slug: 'prompt-engineering',
    name: 'Prompt Engineering',
    icon: <Sparkles className="h-5 w-5" />,
    description: 'Designing, evaluating, and fine-tuning prompt chains',
    glowColor: 'rgba(236, 72, 153, 0.15)',
    accentColor: 'text-pink-400 border-pink-500/30 bg-pink-500/10',
    jobCount: 234,
    isPopular: true,
  },
  {
    id: '7',
    slug: 'translation',
    name: 'NLP & Global Data',
    icon: <Globe className="h-5 w-5" />,
    description: 'Cross-cultural dialect evaluation and global language models',
    glowColor: 'rgba(99, 102, 241, 0.15)',
    accentColor: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
    jobCount: 67,
  },
  {
    id: '8',
    slug: 'linguistics',
    name: 'Linguistics & Semantics',
    icon: <BookOpen className="h-5 w-5" />,
    description: 'Structural linguistics, grammar, and semantic parsing',
    glowColor: 'rgba(244, 63, 94, 0.15)',
    accentColor: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    jobCount: 45,
    isNew: true,
  },
  {
    id: '9',
    slug: 'cybersecurity',
    name: 'AI Safety & Security',
    icon: <Shield className="h-5 w-5" />,
    description: 'Red teaming, adversarial prompts, and safety alignment',
    glowColor: 'rgba(239, 68, 68, 0.15)',
    accentColor: 'text-red-400 border-red-500/30 bg-red-500/10',
    jobCount: 78,
  },
  {
    id: '10',
    slug: 'healthcare',
    name: 'Medical & Healthcare',
    icon: <Heart className="h-5 w-5" />,
    description: 'Clinical data validation and medical AI evaluation',
    glowColor: 'rgba(20, 184, 166, 0.15)',
    accentColor: 'text-teal-400 border-teal-500/30 bg-teal-500/10',
    jobCount: 56,
    isNew: true,
  },
  {
    id: '11',
    slug: 'finance',
    name: 'Financial Intelligence',
    icon: <DollarSign className="h-5 w-5" />,
    description: 'Financial reasoning, extraction, and algorithmic auditing',
    glowColor: 'rgba(34, 197, 94, 0.15)',
    accentColor: 'text-green-400 border-green-500/30 bg-green-500/10',
    jobCount: 89,
  },
  {
    id: '12',
    slug: 'legal',
    name: 'Legal & Compliance',
    icon: <Scale className="h-5 w-5" />,
    description: 'Contract analysis, legal reasoning, and policy compliance',
    glowColor: 'rgba(168, 85, 247, 0.15)',
    accentColor: 'text-violet-400 border-violet-500/30 bg-violet-500/10',
    jobCount: 34,
  },
];

export const CategorySection = ({
  title = 'Explore AI Domains',
  subtitle = 'Find high-impact AI training and annotation projects suited to your skills',
  className,
  limit = 8,
  showSearch = true,
  showViewAll = true,
  variant = 'grid',
  onCategorySelect
}: CategorySectionProps) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCategories, setFilteredCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        const limited = MOCK_CATEGORIES.slice(0, limit);
        setCategories(limited);
        setFilteredCategories(limited);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [limit]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredCategories(categories);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = categories.filter((cat: any) =>
      cat.name.toLowerCase().includes(query) ||
      cat.description.toLowerCase().includes(query)
    );
    setFilteredCategories(filtered);
  }, [searchQuery, categories]);

  const handleCategoryClick = (category: any) => {
    if (onCategorySelect) {
      onCategorySelect(category);
    }
  };

  // Skeleton Loading State
  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56 rounded-lg bg-white/5 backdrop-blur-md" />
            <Skeleton className="h-4 w-72 rounded-lg bg-white/5 backdrop-blur-md" />
          </div>
          <Skeleton className="h-10 w-28 rounded-xl bg-white/5 backdrop-blur-md" />
        </div>
        {showSearch && <Skeleton className="h-12 w-full rounded-2xl bg-white/5 backdrop-blur-md" />}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(limit)].map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md" />
          ))}
        </div>
      </div>
    );
  }

  if (categories.length === 0) return null;

  // Glassmorphic Search Bar
  const renderSearchBar = () => (
    showSearch && (
      <div className="relative group">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-purple-500/10 to-blue-500/20 blur-md opacity-40 group-hover:opacity-70 transition-opacity duration-300" />
        <div className="relative flex items-center">
          <Search className="absolute left-4 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            type="text"
            placeholder="Search AI domains, skills, or specialized tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 pr-10 h-12 rounded-2xl bg-background/40 backdrop-blur-xl border border-white/10 shadow-inner focus-visible:ring-1 focus-visible:ring-primary/50 focus-visible:border-primary/50 text-sm transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-4 p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>
    )
  );

  // Compact Variant
  if (variant === 'compact') {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg tracking-tight text-foreground">{title}</h3>
          {showViewAll && (
            <Link href="/jobs">
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10 rounded-xl">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {categories.slice(0, 6).map((category: any) => (
            <Link key={category.id} href={`/categories/${category.slug}`} onClick={() => handleCategoryClick(category)}>
              <div
                className={cn(
                  'group flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium backdrop-blur-xl border transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]',
                  category.accentColor
                )}
              >
                <span className="transition-transform duration-300 group-hover:scale-110">{category.icon}</span>
                <span className="font-medium text-foreground">{category.name}</span>
                <span className="text-[10px] opacity-60 font-mono">({category.jobCount})</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // List Variant
  if (variant === 'list') {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
          {showViewAll && (
            <Link href="/jobs" className="self-start sm:self-auto">
              <Button variant="outline" className="gap-2 rounded-xl border-white/10 bg-background/30 backdrop-blur-xl hover:bg-white/10 hover:border-white/20 transition-all">
                View All Categories
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>

        {renderSearchBar()}

        <div className="space-y-3">
          {filteredCategories.map((category: any) => (
            <Link key={category.id} href={`/categories/${category.slug}`} onClick={() => handleCategoryClick(category)}>
              <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-background/40 backdrop-blur-xl p-4 hover:border-white/20 hover:bg-white/[0.03] transition-all duration-300">
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(600px circle at left center, ${category.glowColor}, transparent 40%)` }}
                />

                <div className="relative flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      'p-3 rounded-xl border backdrop-blur-md transition-transform duration-300 group-hover:scale-105',
                      category.accentColor
                    )}>
                      {category.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {category.name}
                        </h4>
                        {category.isPopular && (
                          <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md gap-1">
                            <Star className="h-2.5 w-2.5 fill-amber-400" /> Popular
                          </Badge>
                        )}
                        {category.isNew && (
                          <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md gap-1">
                            <Sparkles className="h-2.5 w-2.5" /> New
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{category.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-muted-foreground">
                      {category.jobCount} roles
                    </span>
                    <div className="h-8 w-8 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/30 group-hover:bg-primary/10 transition-all">
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-12 rounded-2xl border border-dashed border-white/10 bg-background/20 backdrop-blur-xl">
            <Search className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground font-medium">No matching categories found</p>
          </div>
        )}
      </div>
    );
  }

  // Default Grid Variant
  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary backdrop-blur-md">
              <Grid className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1.5">{subtitle}</p>
        </div>
        {showViewAll && (
          <Link href="/jobs" className="self-start sm:self-auto">
            <Button variant="outline" className="gap-2 rounded-xl border-white/10 bg-background/30 backdrop-blur-xl hover:bg-white/10 hover:border-white/20 transition-all">
              Explore All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      {/* Search Input */}
      {renderSearchBar()}

      {/* Glassmorphic Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredCategories.map((category: any) => (
          <Link key={category.id} href={`/categories/${category.slug}`} onClick={() => handleCategoryClick(category)}>
            <Card className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-background/30 backdrop-blur-xl p-5 hover:border-white/20 hover:bg-background/50 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 flex flex-col justify-between">

              {/* Dynamic Glow Overlay */}
              <div
                className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ background: `radial-gradient(350px circle at top center, ${category.glowColor}, transparent 70%)` }}
              />

              <div className="relative space-y-3">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    'p-3 rounded-2xl border backdrop-blur-xl transition-transform duration-300 group-hover:scale-110 shadow-sm',
                    category.accentColor
                  )}>
                    {category.icon}
                  </div>
                  <div className="flex items-center gap-1">
                    {category.isPopular && (
                      <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md">
                        Popular
                      </Badge>
                    )}
                    {category.isNew && (
                      <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md">
                        New
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                    {category.name}
                  </h4>
                  <p className="text-xs text-muted-foreground/80 mt-1 line-clamp-2 leading-relaxed">
                    {category.description}
                  </p>
                </div>
              </div>

              <div className="relative pt-4 mt-2 border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground/80">{category.jobCount} open roles</span>
                <span className="text-primary font-medium opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all flex items-center gap-1">
                  Browse <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="text-center py-12 rounded-2xl border border-dashed border-white/10 bg-background/20 backdrop-blur-xl">
          <Search className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-medium">No matching AI domains found</p>
        </div>
      )}
    </div>
  );
};

export default CategorySection;