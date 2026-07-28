'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  Check,
  X,
  Plus,
  Building2,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  CheckCircle,
  Star,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Award,
  Shield,
  Users,
  Globe,
  Code,
  Brain,
  Database,
  Cloud,
  Cpu,
  Rocket,
  TrendingUp,
  Zap,
  Crown,
  Medal,
  Trophy,
  AtSign,
  Link as LinkIcon,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Building,
  Factory,
  PenTool,
  BarChart,
  PieChart,
  Activity,
  UserCheck,
  UserPlus,
  UserX,
  MoreVertical,
  Filter as FilterIcon,
  SlidersHorizontal,
  Grid,
  List,
  LayoutGrid,
  List as ListIcon,
  Hash,
  Tag,
  Layers
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types with flexible any support
export interface Platform {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  category: 'ai_training' | 'data_annotation' | 'development' | 'research' | 'consulting' | 'other';
  website?: string;
  isVerified?: boolean;
  isPopular?: boolean;
  experience?: string;
  rating?: number;
  reviews?: number;
  [key: string]: any;
}

export interface PlatformSelectorProps {
  className?: string;
  selectedPlatforms?: string[];
  onPlatformsChange?: (platforms: string[]) => void;
  onAdd?: (platform: string) => void;
  onRemove?: (platform: string) => void;
  maxPlatforms?: number;
  searchable?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  placeholder?: string;
  variant?: 'default' | 'compact' | 'minimal';
  showDescriptions?: boolean;
  showCategories?: boolean;
  categories?: string[];
  [key: string]: any;
}

// Available platforms
const AVAILABLE_PLATFORMS: Platform[] = [
  {
    id: 'outlier',
    name: 'Outlier',
    slug: 'outlier',
    category: 'ai_training',
    description: 'AI training and evaluation platform',
    isVerified: true,
    isPopular: true,
    rating: 4.5,
    reviews: 134,
  },
  {
    id: 'scale-ai',
    name: 'Scale AI',
    slug: 'scale-ai',
    category: 'data_annotation',
    description: 'Data annotation and AI infrastructure',
    isVerified: true,
    isPopular: true,
    rating: 4.6,
    reviews: 156,
  },
  {
    id: 'mercor',
    name: 'Mercor',
    slug: 'mercor',
    category: 'ai_training',
    description: 'AI training and data annotation platform',
    isVerified: true,
    isPopular: true,
    rating: 4.8,
    reviews: 234,
  },
  {
    id: 'alignerr',
    name: 'Alignerr',
    slug: 'alignerr',
    category: 'research',
    description: 'AI alignment and safety research',
    isVerified: true,
    isPopular: false,
    rating: 4.9,
    reviews: 78,
  },
  {
    id: 'turing',
    name: 'Turing',
    slug: 'turing',
    category: 'development',
    description: 'AI developer matching platform',
    isVerified: true,
    isPopular: true,
    rating: 4.7,
    reviews: 189,
  },
  {
    id: 'micro1',
    name: 'Micro1',
    slug: 'micro1',
    category: 'data_annotation',
    description: 'Micro-tasking and data annotation',
    isVerified: true,
    isPopular: false,
    rating: 4.3,
    reviews: 98,
  },
  {
    id: 'sme-careers',
    name: 'SME Careers',
    slug: 'sme-careers',
    category: 'consulting',
    description: 'Subject matter expert recruitment',
    isVerified: false,
    isPopular: false,
    rating: 4.4,
    reviews: 67,
  },
  {
    id: 'vetto',
    name: 'Vetto',
    slug: 'vetto',
    category: 'ai_training',
    description: 'AI quality analysis and testing',
    isVerified: false,
    isPopular: false,
    rating: 4.6,
    reviews: 45,
  },
  {
    id: 'afterquery',
    name: 'AfterQuery',
    slug: 'afterquery',
    category: 'ai_training',
    description: 'AI query optimization and training',
    isVerified: false,
    isPopular: false,
    rating: 4.2,
    reviews: 34,
  },
  {
    id: 'terac',
    name: 'Terac',
    slug: 'terac',
    category: 'research',
    description: 'AI research and development',
    isVerified: false,
    isPopular: false,
    rating: 4.8,
    reviews: 56,
  },
  {
    id: 'surge-ai',
    name: 'Surge AI',
    slug: 'surge-ai',
    category: 'data_annotation',
    description: 'Data annotation platform',
    isVerified: true,
    isPopular: false,
    rating: 4.4,
    reviews: 89,
  },
  {
    id: 'invisible',
    name: 'Invisible',
    slug: 'invisible',
    category: 'ai_training',
    description: 'AI training and data services',
    isVerified: true,
    isPopular: false,
    rating: 4.5,
    reviews: 76,
  },
  {
    id: 'remotasks',
    name: 'Remotasks',
    slug: 'remotasks',
    category: 'data_annotation',
    description: 'Remote data annotation platform',
    isVerified: true,
    isPopular: false,
    rating: 4.2,
    reviews: 123,
  },
  {
    id: 'dataannotation',
    name: 'DataAnnotation',
    slug: 'dataannotation',
    category: 'data_annotation',
    description: 'Data annotation services',
    isVerified: true,
    isPopular: false,
    rating: 4.3,
    reviews: 98,
  },
  {
    id: 'toloka',
    name: 'Toloka',
    slug: 'toloka',
    category: 'data_annotation',
    description: 'Data labeling platform',
    isVerified: true,
    isPopular: false,
    rating: 4.1,
    reviews: 67,
  },
  {
    id: 'appen',
    name: 'Appen',
    slug: 'appen',
    category: 'data_annotation',
    description: 'Data annotation and AI services',
    isVerified: true,
    isPopular: false,
    rating: 4.0,
    reviews: 145,
  },
  {
    id: 'handshake',
    name: 'Handshake',
    slug: 'handshake',
    category: 'other',
    description: 'Career network for students',
    isVerified: false,
    isPopular: false,
    rating: 4.2,
    reviews: 56,
  },
];

// Category labels and modern glassmorphism styling
const CATEGORY_INFO: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  ai_training: {
    label: 'AI Training',
    color: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
    icon: <Brain className="h-3.5 w-3.5" />,
  },
  data_annotation: {
    label: 'Data Annotation',
    color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    icon: <Database className="h-3.5 w-3.5" />,
  },
  development: {
    label: 'Development',
    color: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
    icon: <Code className="h-3.5 w-3.5" />,
  },
  research: {
    label: 'Research',
    color: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    icon: <Rocket className="h-3.5 w-3.5" />,
  },
  consulting: {
    label: 'Consulting',
    color: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
    icon: <Briefcase className="h-3.5 w-3.5" />,
  },
  other: {
    label: 'Other',
    color: 'bg-white/10 text-foreground border-white/20',
    icon: <Globe className="h-3.5 w-3.5" />,
  },
};

export const PlatformSelector = ({
  className,
  selectedPlatforms = [],
  onPlatformsChange,
  onAdd,
  onRemove,
  maxPlatforms = 20,
  searchable = true,
  readOnly = false,
  loading = false,
  placeholder = 'Search platforms by name or keyword...',
  variant = 'default',
  showDescriptions = true,
  showCategories = true,
  categories = ['ai_training', 'data_annotation', 'development', 'research', 'consulting', 'other'],
}: PlatformSelectorProps) => {
  // ✅ FIXED: Use individual toast methods
  const { addSuccess, addError, addInfo } = useToast();
  const [platforms, setPlatforms] = useState<string[]>(selectedPlatforms);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Update platforms when prop changes
  useEffect(() => {
    setPlatforms(selectedPlatforms);
  }, [selectedPlatforms]);

  // Filter platforms
  const filteredPlatforms = AVAILABLE_PLATFORMS.filter(platform => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        platform.name.toLowerCase().includes(query) ||
        platform.slug.toLowerCase().includes(query) ||
        (platform.description?.toLowerCase().includes(query) || false);
      if (!matchesSearch) return false;
    }

    if (selectedCategory !== 'all' && platform.category !== selectedCategory) return false;

    return true;
  });

  // Exclude already selected platforms
  const availablePlatforms = filteredPlatforms.filter(
    platform => !platforms.includes(platform.id)
  );

  const getPlatform = (id: string) => {
    return AVAILABLE_PLATFORMS.find(p => p.id === id);
  };

  const togglePlatform = (platformId: string) => {
    if (readOnly) return;

    if (platforms.includes(platformId)) {
      const updated = platforms.filter(id => id !== platformId);
      setPlatforms(updated);
      onPlatformsChange?.(updated);
      onRemove?.(platformId);
      const platform = getPlatform(platformId);
      addInfo(`${platform?.name || 'Platform'} removed`);
    } else {
      if (platforms.length >= maxPlatforms) {
        addError(`You can only select up to ${maxPlatforms} platforms`);
        return;
      }
      const updated = [...platforms, platformId];
      setPlatforms(updated);
      onPlatformsChange?.(updated);
      onAdd?.(platformId);
      const platform = getPlatform(platformId);
      addSuccess(`${platform?.name || 'Platform'} added`);
    }
  };

  const getCategoryInfo = (category: string) => {
    return CATEGORY_INFO[category] || CATEGORY_INFO.other;
  };

  // Loading state
  if (loading) {
    return (
      <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4', className)}>
        <Skeleton className="h-10 w-full bg-white/10 rounded-2xl" />
        <div className="flex flex-wrap gap-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-9 w-28 bg-white/10 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex flex-wrap gap-2">
          {platforms.map((id) => {
            const platform = getPlatform(id);
            if (!platform) return null;
            return (
              <span key={id} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-foreground backdrop-blur-md shadow-sm">
                <span>{platform.name}</span>
              </span>
            );
          })}
          {platforms.length === 0 && (
            <span className="text-xs text-muted-foreground italic">No platforms selected</span>
          )}
        </div>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl space-y-4 relative overflow-hidden', className)}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-bold text-sm text-foreground tracking-tight">Platforms</span>
          </div>
          <span className="text-xs text-muted-foreground font-semibold">{platforms.length} / {maxPlatforms}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {platforms.map((id) => {
            const platform = getPlatform(id);
            if (!platform) return null;
            const categoryInfo = getCategoryInfo(platform.category);
            return (
              <div
                key={id}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-sm text-xs font-medium', categoryInfo.color)}
              >
                <span>{platform.name}</span>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => togglePlatform(id)}
                    className="hover:text-destructive transition-colors ml-1 p-0.5"
                    aria-label={`Remove ${platform.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          {platforms.length === 0 && (
            <p className="text-xs text-muted-foreground py-1">No platforms selected yet.</p>
          )}
        </div>
      </div>
    );
  }

  // Default variant (Full Glassmorphism Concept)
  return (
    <div className={cn('p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden space-y-6', className)}>
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-white/10 border border-white/20 text-primary shadow-sm backdrop-blur-md">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-foreground tracking-tight">Platforms & Ecosystems</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Select the platforms where you have active profiles or experience</p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 text-foreground border border-white/20 backdrop-blur-md shadow-sm">
          {platforms.length} / {maxPlatforms} Selected
        </span>
      </div>

      {/* Selected Platforms Pills */}
      <div className="flex flex-wrap gap-2.5 min-h-[50px] p-4 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
        {platforms.map((id) => {
          const platform = getPlatform(id);
          if (!platform) return null;
          const categoryInfo = getCategoryInfo(platform.category);
          return (
            <div
              key={id}
              className={cn(
                'flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-lg transition-all duration-300 group',
                categoryInfo.color
              )}
            >
              <div className="flex items-center gap-2">
                {platform.isVerified && (
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                )}
                <span className="text-xs font-bold tracking-tight text-foreground">{platform.name}</span>
                {platform.isPopular && (
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                )}
              </div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => togglePlatform(id)}
                  className="p-1 rounded-xl hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all ml-1"
                  aria-label={`Remove ${platform.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
        {platforms.length === 0 && (
          <div className="w-full flex flex-col items-center justify-center py-6 text-center text-muted-foreground space-y-1">
            <Building2 className="h-8 w-8 text-white/20 mb-1 animate-pulse" />
            <p className="text-sm font-semibold">No platforms selected yet</p>
            <p className="text-xs text-muted-foreground/80">Search and select platforms from the list below</p>
          </div>
        )}
      </div>

      {/* Search and Filters Section */}
      {!readOnly && platforms.length < maxPlatforms && (
        <div className="space-y-4 pt-2 border-t border-white/10">
          <div className="flex flex-col md:flex-row gap-3">
            {searchable && (
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={placeholder}
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/5 border-white/15 text-foreground placeholder:text-muted-foreground rounded-2xl h-12 text-sm backdrop-blur-md shadow-inner focus-visible:ring-primary"
                />
              </div>
            )}

            {showCategories && (
              <div className="flex items-center bg-white/5 border border-white/15 px-4 rounded-2xl backdrop-blur-md h-12">
                <select
                  value={selectedCategory}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedCategory(e.target.value)}
                  className="bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer w-full [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => {
                    const info = getCategoryInfo(cat);
                    return (
                      <option key={cat} value={cat}>{info.label}</option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/15 rounded-2xl backdrop-blur-md h-12">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2.5 rounded-xl transition-all',
                  viewMode === 'grid' ? 'bg-primary text-white shadow-md' : 'hover:bg-white/10 text-muted-foreground'
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2.5 rounded-xl transition-all',
                  viewMode === 'list' ? 'bg-primary text-white shadow-md' : 'hover:bg-white/10 text-muted-foreground'
                )}
                aria-label="List view"
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Platform Available Options Container */}
          {availablePlatforms.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                {availablePlatforms.map((platform) => {
                  const categoryInfo = getCategoryInfo(platform.category);
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => togglePlatform(platform.id)}
                      className="flex flex-col justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 transition-all text-left group shadow-sm backdrop-blur-md"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{platform.name}</span>
                            {platform.isVerified && (
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            {platform.isPopular && (
                              <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                            )}
                          </div>
                          <div className="w-6 h-6 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/50 transition-all">
                            <Plus className="h-3.5 w-3.5" />
                          </div>
                        </div>
                        {showDescriptions && platform.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                            {platform.description}
                          </p>
                        )}
                      </div>
                      {showCategories && (
                        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border w-fit backdrop-blur-md', categoryInfo.color)}>
                          {categoryInfo.icon}
                          {categoryInfo.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                {availablePlatforms.map((platform) => {
                  const categoryInfo = getCategoryInfo(platform.category);
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => togglePlatform(platform.id)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 transition-all text-left group backdrop-blur-md shadow-sm"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                          {platform.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{platform.name}</span>
                            {platform.isVerified && (
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                            )}
                            {platform.isPopular && (
                              <Star className="h-3 w-3 text-amber-400 fill-amber-400 flex-shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {showDescriptions && platform.description && (
                              <span className="text-xs text-muted-foreground truncate max-w-md">
                                {platform.description}
                              </span>
                            )}
                            {showCategories && (
                              <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-bold border', categoryInfo.color)}>
                                {categoryInfo.label}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="w-7 h-7 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/50 transition-all flex-shrink-0">
                        <Plus className="h-4 w-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="text-center py-10 space-y-2">
              <Building2 className="h-8 w-8 text-white/30 mx-auto animate-pulse" />
              <p className="text-sm font-semibold text-foreground">No matching platforms found</p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-primary hover:underline font-semibold"
                >
                  Clear search filters
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Helper */}
      <div className="pt-2 flex items-center justify-between text-xs text-muted-foreground px-1">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Adding your platforms helps recruiters find you for targeted contract work.</span>
        </div>
        <span>{maxPlatforms - platforms.length} slots remaining</span>
      </div>
    </div>
  );
};

// =============================================
// 2. PLATFORM SELECTOR WITH LOGOS
// =============================================

export interface PlatformSelectorWithLogosProps extends PlatformSelectorProps {
  showLogos?: boolean;
  logoSize?: 'sm' | 'default' | 'lg';
}

export const PlatformSelectorWithLogos = ({
  showLogos = true,
  logoSize = 'default',
  ...props
}: PlatformSelectorWithLogosProps) => {
  return <PlatformSelector {...props} />;
};

// =============================================
// 3. EXPORTS
// =============================================

export default PlatformSelector;