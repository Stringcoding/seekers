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
  ChevronRight,
  Briefcase,
  FileText,
  Zap,
  Brain,
  Award,
  Cpu,
  BarChart,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// ============================================
// TYPES
// ============================================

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
  sort_order?: number;
  parent_id?: string | null;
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

// ============================================
// CONSTANTS
// ============================================

// Icon mapping based on category name/slug
const getIconComponent = (icon: string | null, name: string): React.ReactNode => {
  const iconMap: Record<string, React.ReactNode> = {
    'writing': <PenTool className="h-5 w-5" />,
    'languages': <Languages className="h-5 w-5" />,
    'stem': <Rocket className="h-5 w-5" />,
    'programming': <Code className="h-5 w-5" />,
    'data-annotation': <Target className="h-5 w-5" />,
    'prompt-engineering': <Sparkles className="h-5 w-5" />,
    'translation': <Globe className="h-5 w-5" />,
    'linguistics': <BookOpen className="h-5 w-5" />,
    'cybersecurity': <Shield className="h-5 w-5" />,
    'healthcare': <Heart className="h-5 w-5" />,
    'finance': <DollarSign className="h-5 w-5" />,
    'legal': <Scale className="h-5 w-5" />,
    'ai-writing': <PenTool className="h-5 w-5" />,
    'machine-learning': <Brain className="h-5 w-5" />,
    'computer-vision': <Eye className="h-5 w-5" />,
    'ai-safety': <Shield className="h-5 w-5" />,
    'general-ai': <Sparkles className="h-5 w-5" />,
    'coding': <Code className="h-5 w-5" />,
    'customer-support': <Briefcase className="h-5 w-5" />,
    'education': <Award className="h-5 w-5" />,
  };

  if (icon && iconMap[icon]) return iconMap[icon];

  // Fallback based on name
  const nameLower = name.toLowerCase();
  if (nameLower.includes('writing') || nameLower.includes('content')) return <PenTool className="h-5 w-5" />;
  if (nameLower.includes('language') || nameLower.includes('translation')) return <Languages className="h-5 w-5" />;
  if (nameLower.includes('stem') || nameLower.includes('math') || nameLower.includes('science')) return <Rocket className="h-5 w-5" />;
  if (nameLower.includes('program') || nameLower.includes('code') || nameLower.includes('software')) return <Code className="h-5 w-5" />;
  if (nameLower.includes('annotation') || nameLower.includes('label')) return <Target className="h-5 w-5" />;
  if (nameLower.includes('prompt') || nameLower.includes('engineering')) return <Sparkles className="h-5 w-5" />;
  if (nameLower.includes('security') || nameLower.includes('safety')) return <Shield className="h-5 w-5" />;
  if (nameLower.includes('health') || nameLower.includes('medical')) return <Heart className="h-5 w-5" />;
  if (nameLower.includes('finance')) return <DollarSign className="h-5 w-5" />;
  if (nameLower.includes('legal') || nameLower.includes('compliance')) return <Scale className="h-5 w-5" />;
  if (nameLower.includes('linguistics')) return <BookOpen className="h-5 w-5" />;

  return <Briefcase className="h-5 w-5" />;
};

// Color mapping based on category color field or name
const getAccentColor = (color: string | null, name: string): string => {
  const colorMap: Record<string, string> = {
    'purple': 'text-purple-400 border-purple-500/30 bg-purple-500/10',
    'blue': 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    'green': 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    'amber': 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    'cyan': 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    'pink': 'text-pink-400 border-pink-500/30 bg-pink-500/10',
    'indigo': 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
    'rose': 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    'red': 'text-red-400 border-red-500/30 bg-red-500/10',
    'teal': 'text-teal-400 border-teal-500/30 bg-teal-500/10',
    'violet': 'text-violet-400 border-violet-500/30 bg-violet-500/10',
    'emerald': 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    'sky': 'text-sky-400 border-sky-500/30 bg-sky-500/10',
    'orange': 'text-orange-400 border-orange-500/30 bg-orange-500/10',
  };

  if (color && colorMap[color]) return colorMap[color];

  // Fallback based on name
  const nameLower = name.toLowerCase();
  if (nameLower.includes('writing') || nameLower.includes('content')) return 'text-purple-400 border-purple-500/30 bg-purple-500/10';
  if (nameLower.includes('language') || nameLower.includes('translation')) return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
  if (nameLower.includes('stem') || nameLower.includes('math')) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (nameLower.includes('program') || nameLower.includes('code')) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  if (nameLower.includes('annotation')) return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
  if (nameLower.includes('prompt')) return 'text-pink-400 border-pink-500/30 bg-pink-500/10';
  if (nameLower.includes('security') || nameLower.includes('safety')) return 'text-red-400 border-red-500/30 bg-red-500/10';
  if (nameLower.includes('health') || nameLower.includes('medical')) return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
  if (nameLower.includes('finance')) return 'text-green-400 border-green-500/30 bg-green-500/10';
  if (nameLower.includes('legal')) return 'text-violet-400 border-violet-500/30 bg-violet-500/10';
  if (nameLower.includes('linguistics')) return 'text-rose-400 border-rose-500/30 bg-rose-500/10';

  return 'text-primary border-primary/30 bg-primary/10';
};

const getGlowColor = (color: string | null, name: string): string => {
  const glowMap: Record<string, string> = {
    'purple': 'rgba(168, 85, 247, 0.15)',
    'blue': 'rgba(59, 130, 246, 0.15)',
    'green': 'rgba(16, 185, 129, 0.15)',
    'amber': 'rgba(249, 115, 22, 0.15)',
    'cyan': 'rgba(6, 182, 212, 0.15)',
    'pink': 'rgba(236, 72, 153, 0.15)',
    'indigo': 'rgba(99, 102, 241, 0.15)',
    'rose': 'rgba(244, 63, 94, 0.15)',
    'red': 'rgba(239, 68, 68, 0.15)',
    'teal': 'rgba(20, 184, 166, 0.15)',
    'violet': 'rgba(168, 85, 247, 0.15)',
    'emerald': 'rgba(16, 185, 129, 0.15)',
    'sky': 'rgba(14, 165, 233, 0.15)',
    'orange': 'rgba(249, 115, 22, 0.15)',
  };

  if (color && glowMap[color]) return glowMap[color];

  const nameLower = name.toLowerCase();
  if (nameLower.includes('writing')) return 'rgba(168, 85, 247, 0.15)';
  if (nameLower.includes('language') || nameLower.includes('translation')) return 'rgba(59, 130, 246, 0.15)';
  if (nameLower.includes('stem') || nameLower.includes('math')) return 'rgba(16, 185, 129, 0.15)';
  if (nameLower.includes('program') || nameLower.includes('code')) return 'rgba(249, 115, 22, 0.15)';
  if (nameLower.includes('annotation')) return 'rgba(6, 182, 212, 0.15)';
  if (nameLower.includes('prompt')) return 'rgba(236, 72, 153, 0.15)';
  if (nameLower.includes('security') || nameLower.includes('safety')) return 'rgba(239, 68, 68, 0.15)';
  if (nameLower.includes('health') || nameLower.includes('medical')) return 'rgba(20, 184, 166, 0.15)';
  if (nameLower.includes('finance')) return 'rgba(34, 197, 94, 0.15)';
  if (nameLower.includes('legal')) return 'rgba(168, 85, 247, 0.15)';
  if (nameLower.includes('linguistics')) return 'rgba(244, 63, 94, 0.15)';

  return 'rgba(99, 102, 241, 0.15)';
};

// ============================================
// COMPONENT
// ============================================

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

  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        // 1. Fetch categories from Supabase
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (categoriesError) throw categoriesError;

        // 2. Get job counts for each category
        const categoriesWithCounts = await Promise.all(
          (categoriesData || []).map(async (cat) => {
            const { count, error: countError } = await supabase
              .from('job_categories')
              .select('*', { count: 'exact', head: true })
              .eq('category_id', cat.id);

            if (countError) throw countError;

            const jobCount = count || 0;

            // Determine if category is popular (has > 50 jobs)
            const isPopular = jobCount > 50;

            // Determine if category is new (created in last 7 days)
            const createdAt = new Date(cat.created_at);
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const isNew = createdAt > sevenDaysAgo;

            return {
              id: cat.id,
              slug: cat.slug,
              name: cat.name,
              icon: getIconComponent(cat.icon, cat.name),
              description: cat.description || `Explore ${cat.name} opportunities`,
              glowColor: getGlowColor(cat.color, cat.name),
              accentColor: getAccentColor(cat.color, cat.name),
              jobCount: jobCount,
              isPopular: isPopular,
              isNew: isNew,
              sort_order: cat.sort_order,
              parent_id: cat.parent_id,
            };
          })
        );

        // Sort by job count (popular first) then by sort_order
        const sorted = categoriesWithCounts.sort((a, b) => {
          if (a.isPopular && !b.isPopular) return -1;
          if (!a.isPopular && b.isPopular) return 1;
          return (a.sort_order || 0) - (b.sort_order || 0);
        });

        // Apply limit
        const limited = sorted.slice(0, limit);
        setCategories(limited);
        setFilteredCategories(limited);

      } catch (error: any) {
        console.error('Error fetching categories:', error);
        addError('Failed to load categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [limit, supabase, addError]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredCategories(categories);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = categories.filter((cat) =>
      cat.name.toLowerCase().includes(query) ||
      cat.description.toLowerCase().includes(query)
    );
    setFilteredCategories(filtered);
  }, [searchQuery, categories]);

  const handleCategoryClick = (category: Category) => {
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

  if (categories.length === 0) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
        </div>
        <div className="text-center py-12 rounded-2xl border border-dashed border-white/10 bg-background/20 backdrop-blur-xl">
          <Briefcase className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-medium">No categories available yet</p>
          <p className="text-xs text-muted-foreground mt-1">Categories will appear here once created</p>
        </div>
      </div>
    );
  }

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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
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
          {categories.slice(0, 6).map((category) => (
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
          {filteredCategories.map((category) => (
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
        {filteredCategories.map((category) => (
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