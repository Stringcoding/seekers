'use client';

import { useState, useEffect } from 'react';
import {
  Globe,
  MapPin,
  TrendingUp,
  TrendingDown,
  Users,
  Briefcase,
  Building2,
  DollarSign,
  Clock,
  Calendar,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  X,
  Loader2,
  RefreshCw,
  Download,
  Printer,
  BarChart,
  PieChart,
  Activity,
  Award,
  Shield,
  Star,
  Medal,
  Trophy,
  Crown,
  Rocket,
  Zap,
  Sparkles,
  Eye,
  Share2,
  MoreVertical,
  Grid,
  List,
  LayoutGrid,
  List as ListIcon,
  Hash,
  Tag,
  Layers,
  Map,
  Flag,
  Globe2,
  Pin,
  Compass,
  Navigation,
  Locate
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types
export interface CountryStats {
  code: string;
  name: string;
  flag: string;
  region: string;
  jobs_count: number;
  users_count: number;
  applications_count: number;
  companies_count: number;
  avg_salary: number;
  growth_rate: number;
  top_categories: string[];
  top_companies: string[];
  top_skills: string[];
  trend: 'up' | 'down' | 'stable';
  percentage: number;
}

export interface CountryStatsProps {
  className?: string;
  stats?: CountryStats[];
  onCountryClick?: (country: string) => void;
  loading?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  showSearch?: boolean;
  showFilters?: boolean;
  limit?: number;
  sortBy?: 'jobs' | 'users' | 'growth' | 'salary' | 'name';
  sortOrder?: 'asc' | 'desc';
}

// Mock country stats data
const MOCK_COUNTRY_STATS: CountryStats[] = [
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    region: 'North America',
    jobs_count: 567,
    users_count: 2345,
    applications_count: 1234,
    companies_count: 89,
    avg_salary: 85000,
    growth_rate: 12.5,
    top_categories: ['AI Training', 'Machine Learning', 'Data Science'],
    top_companies: ['Mercor', 'Turing', 'Scale AI'],
    top_skills: ['Python', 'Machine Learning', 'Data Annotation'],
    trend: 'up',
    percentage: 35,
  },
  {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    region: 'Africa',
    jobs_count: 345,
    users_count: 1890,
    applications_count: 890,
    companies_count: 34,
    avg_salary: 45000,
    growth_rate: 18.7,
    top_categories: ['Data Annotation', 'AI Training', 'Prompt Engineering'],
    top_companies: ['Terac', 'Mercor', 'Outlier'],
    top_skills: ['Data Annotation', 'Python', 'AI Training'],
    trend: 'up',
    percentage: 22,
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    region: 'Europe',
    jobs_count: 234,
    users_count: 1234,
    applications_count: 678,
    companies_count: 45,
    avg_salary: 72000,
    growth_rate: 8.3,
    top_categories: ['AI Research', 'Machine Learning', 'Data Science'],
    top_companies: ['Turing', 'Scale AI', 'Mercor'],
    top_skills: ['Python', 'AI Research', 'Data Science'],
    trend: 'stable',
    percentage: 15,
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    region: 'Asia',
    jobs_count: 189,
    users_count: 987,
    applications_count: 543,
    companies_count: 56,
    avg_salary: 38000,
    growth_rate: 22.4,
    top_categories: ['Data Annotation', 'Software Engineering', 'AI Training'],
    top_companies: ['Micro1', 'Turing', 'Outlier'],
    top_skills: ['JavaScript', 'Python', 'Data Annotation'],
    trend: 'up',
    percentage: 18,
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    region: 'North America',
    jobs_count: 156,
    users_count: 654,
    applications_count: 345,
    companies_count: 28,
    avg_salary: 78000,
    growth_rate: 10.2,
    top_categories: ['AI Training', 'Machine Learning', 'Data Science'],
    top_companies: ['Scale AI', 'Turing', 'Mercor'],
    top_skills: ['Python', 'Machine Learning', 'Data Science'],
    trend: 'up',
    percentage: 10,
  },
  {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    region: 'Europe',
    jobs_count: 89,
    users_count: 432,
    applications_count: 234,
    companies_count: 18,
    avg_salary: 82000,
    growth_rate: 6.8,
    top_categories: ['AI Research', 'Machine Learning', 'Engineering'],
    top_companies: ['Turing', 'Scale AI'],
    top_skills: ['Python', 'AI Research', 'Engineering'],
    trend: 'stable',
    percentage: 5,
  },
  {
    code: 'PH',
    name: 'Philippines',
    flag: '🇵🇭',
    region: 'Asia',
    jobs_count: 42,
    users_count: 321,
    applications_count: 156,
    companies_count: 12,
    avg_salary: 32000,
    growth_rate: 15.6,
    top_categories: ['Data Annotation', 'AI Training'],
    top_companies: ['Outlier', 'Mercor'],
    top_skills: ['Data Annotation', 'English', 'AI Training'],
    trend: 'up',
    percentage: 3,
  },
];

// Region glass badge styles
const REGION_COLORS: Record<string, string> = {
  'North America': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  'Europe': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  'Asia': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  'Africa': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  'South America': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  'Oceania': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
};

export const CountryStats = ({
  className,
  stats: initialStats = MOCK_COUNTRY_STATS,
  onCountryClick,
  loading = false,
  variant = 'default',
  showSearch = true,
  showFilters = true,
  limit,
  sortBy = 'jobs',
  sortOrder = 'desc',
}: CountryStatsProps) => {
  const { toast } = useToast();
  const [stats, setStats] = useState<CountryStats[]>(initialStats);
  const [filteredStats, setFilteredStats] = useState<CountryStats[]>(initialStats);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [sortByField, setSortByField] = useState<any>(sortBy);
  const [sortOrderField, setSortOrderField] = useState<any>(sortOrder);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  // Get unique regions
  const regions = ['all', ...Array.from(new Set(stats.map(s => s.region)))];

  // Filter and sort stats
  useEffect(() => {
    let filtered = [...stats];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((s: any) =>
        s.name.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.region.toLowerCase().includes(query)
      );
    }

    // Region filter
    if (selectedRegion !== 'all') {
      filtered = filtered.filter((s: any) => s.region === selectedRegion);
    }

    // Sort
    filtered.sort((a: any, b: any) => {
      let comparison = 0;
      switch (sortByField) {
        case 'jobs':
          comparison = a.jobs_count - b.jobs_count;
          break;
        case 'users':
          comparison = a.users_count - b.users_count;
          break;
        case 'growth':
          comparison = a.growth_rate - b.growth_rate;
          break;
        case 'salary':
          comparison = a.avg_salary - b.avg_salary;
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        default:
          comparison = a.jobs_count - b.jobs_count;
      }
      return sortOrderField === 'asc' ? comparison : -comparison;
    });

    // Limit
    if (limit) {
      filtered = filtered.slice(0, limit);
    }

    setFilteredStats(filtered);
  }, [stats, searchQuery, selectedRegion, sortByField, sortOrderField, limit]);

  // Get region color
  const getRegionColor = (region: string) => {
    return REGION_COLORS[region] || 'bg-muted/50 text-muted-foreground border-border/80';
  };

  // Format number
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Handle country click
  const handleCountryClick = (country: string) => {
    setSelectedCountry(country);
    onCountryClick?.(country);
  };

  // Loading state
  if (loading) {
    return (
      <Card className={cn('p-6 sm:p-8 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-44 rounded-2xl" />
            <Skeleton className="h-11 w-32 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-3xl" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2.5', className)}>
        {filteredStats.slice(0, 5).map((stat: any) => (
          <div
            key={stat.code}
            className="flex items-center justify-between p-3 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 hover:border-primary/50 transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
            onClick={() => handleCountryClick(stat.code)}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl shadow-sm">{stat.flag}</span>
              <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{stat.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-secondary/80 backdrop-blur-md rounded-xl text-xs py-0.5 px-2.5">
                {stat.jobs_count} jobs
              </Badge>
              <span className={cn(
                'text-xs font-medium flex items-center gap-0.5',
                stat.trend === 'up' ? 'text-emerald-500' :
                  stat.trend === 'down' ? 'text-destructive' :
                    'text-muted-foreground'
              )}>
                {stat.trend === 'up' && <ArrowUp className="h-3 w-3 inline" />}
                {stat.trend === 'down' && <ArrowDown className="h-3 w-3 inline" />}
                {stat.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Card className={cn('p-5 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/50">
          <h4 className="font-bold text-base font-heading flex items-center gap-2 text-foreground">
            <Globe className="h-4 w-4 text-primary" />
            Top Countries
          </h4>
          <Badge variant="outline" className="bg-background/50 backdrop-blur-md rounded-xl text-xs py-1 px-3">
            {filteredStats.length} countries
          </Badge>
        </div>
        <div className="space-y-2.5">
          {filteredStats.slice(0, 5).map((stat: any) => (
            <div
              key={stat.code}
              className="flex items-center justify-between p-3 rounded-2xl bg-background/50 dark:bg-slate-950/50 backdrop-blur-md border border-border/60 hover:border-primary/50 transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
              onClick={() => handleCountryClick(stat.code)}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl">{stat.flag}</span>
                <span className="text-sm font-semibold truncate text-foreground group-hover:text-primary transition-colors">{stat.name}</span>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-muted-foreground font-medium">{stat.jobs_count} jobs</span>
                <span className={cn(
                  'text-xs font-semibold px-2 py-0.5 rounded-lg backdrop-blur-md',
                  stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' :
                    stat.trend === 'down' ? 'bg-destructive/10 text-destructive' :
                      'bg-muted text-muted-foreground'
                )}>
                  {stat.trend === 'up' && '+'}{stat.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // Default variant (Glassmorphic Masterpiece)
  return (
    <Card className={cn('p-6 sm:p-8 bg-background/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl relative overflow-hidden', className)}>
      {/* Ambient glow decoration */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-6 relative z-10">
        {/* Header and Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-xl font-heading text-foreground">Country Statistics</h3>
              <p className="text-xs text-muted-foreground">Global insights, market trends, and talent distribution</p>
            </div>
            <Badge variant="secondary" className="ml-2 bg-secondary/80 backdrop-blur-md rounded-xl px-3 py-1 font-semibold text-xs border border-white/10">
              {filteredStats.length} countries
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {showSearch && (
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search countries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 w-48 sm:w-56 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border-border/80 rounded-2xl text-sm transition-all duration-300 focus:ring-2 focus:ring-primary/40"
                />
              </div>
            )}

            {showFilters && (
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border border-border/80 rounded-2xl px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer h-11 transition-all duration-300 font-medium"
              >
                {regions.map((region: any) => (
                  <option key={region} value={region}>
                    {region === 'all' ? 'All Regions' : region}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortByField}
              onChange={(e) => setSortByField(e.target.value)}
              className="bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border border-border/80 rounded-2xl px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer h-11 transition-all duration-300 font-medium"
            >
              <option value="jobs">Sort: Jobs</option>
              <option value="users">Sort: Users</option>
              <option value="growth">Sort: Growth</option>
              <option value="salary">Sort: Salary</option>
              <option value="name">Sort: Name</option>
            </select>

            <button
              onClick={() => setSortOrderField(sortOrderField === 'asc' ? 'desc' : 'asc')}
              className="p-2.5 rounded-2xl bg-background/60 dark:bg-slate-950/60 backdrop-blur-md border border-border/80 hover:bg-muted/80 transition-all duration-300 shadow-sm"
              title="Toggle sort order"
            >
              {sortOrderField === 'asc' ? (
                <ArrowUp className="h-4 w-4 text-foreground/80" />
              ) : (
                <ArrowDown className="h-4 w-4 text-foreground/80" />
              )}
            </button>

            <div className="flex items-center gap-1 p-1 bg-background/60 dark:bg-slate-950/60 backdrop-blur-md rounded-2xl border border-border/80 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-xl transition-all duration-300',
                  viewMode === 'grid' ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-md' : 'hover:bg-muted/80 text-muted-foreground'
                )}
                title="Grid View"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-xl transition-all duration-300',
                  viewMode === 'list' ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-md' : 'hover:bg-muted/80 text-muted-foreground'
                )}
                title="List View"
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Display */}
        {filteredStats.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStats.map((stat: any) => (
                <Card
                  key={stat.code}
                  className={cn(
                    'p-5 bg-background/60 dark:bg-slate-950/60 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group relative overflow-hidden flex flex-col justify-between hover:scale-[1.01]',
                    selectedCountry === stat.code && 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  )}
                  onMouseEnter={() => setHoveredCountry(stat.code)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => handleCountryClick(stat.code)}
                >
                  {/* Subtle hover accent light */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors pointer-events-none" />

                  <div>
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl shadow-md p-1 rounded-2xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-white/10">{stat.flag}</span>
                        <div>
                          <h4 className="font-bold text-base font-heading group-hover:text-primary transition-colors text-foreground">
                            {stat.name}
                          </h4>
                          <Badge className={cn('text-[10px] font-semibold rounded-xl px-2.5 py-0.5 mt-1 border backdrop-blur-md', getRegionColor(stat.region))}>
                            {stat.region}
                          </Badge>
                        </div>
                      </div>
                      <div className={cn(
                        'flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl backdrop-blur-md border',
                        stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                          stat.trend === 'down' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                            'bg-muted/50 text-muted-foreground border-border/80'
                      )}>
                        {stat.trend === 'up' && <TrendingUp className="h-3 w-3" />}
                        {stat.trend === 'down' && <TrendingDown className="h-3 w-3" />}
                        {stat.percentage}%
                      </div>
                    </div>

                    {/* Metrics grid */}
                    <div className="grid grid-cols-2 gap-2.5 mb-4 text-sm">
                      <div className="p-3 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Briefcase className="h-3 w-3 text-primary" /> Jobs
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatNumber(stat.jobs_count)}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Users className="h-3 w-3 text-primary" /> Users
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatNumber(stat.users_count)}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-primary" /> Companies
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{stat.companies_count}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-background/40 dark:bg-slate-900/40 backdrop-blur-md border border-border/40 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-primary" /> Avg Salary
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatCurrency(stat.avg_salary)}</div>
                      </div>
                    </div>
                  </div>

                  {/* Top Categories Tags */}
                  <div className="pt-3 border-t border-border/40">
                    <div className="flex flex-wrap gap-1.5">
                      {stat.top_categories.slice(0, 3).map((category: any) => (
                        <Badge key={category} variant="secondary" className="text-[10px] bg-secondary/60 dark:bg-slate-900/60 backdrop-blur-md rounded-xl border border-white/10 px-2.5 py-1 font-medium">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="border border-border/80 rounded-3xl overflow-hidden bg-background/40 dark:bg-slate-950/40 backdrop-blur-2xl shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-muted/40 backdrop-blur-md border-b border-border/80">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Country</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Jobs</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Users</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Companies</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Avg Salary</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Growth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredStats.map((stat: any) => (
                    <tr
                      key={stat.code}
                      className="hover:bg-muted/40 transition-colors cursor-pointer"
                      onClick={() => handleCountryClick(stat.code)}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{stat.flag}</span>
                          <div>
                            <span className="font-bold text-foreground text-sm block">{stat.name}</span>
                            <span className="text-[11px] text-muted-foreground">{stat.region}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-foreground">{stat.jobs_count}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-foreground">{formatNumber(stat.users_count)}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-foreground">{stat.companies_count}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-foreground">{formatCurrency(stat.avg_salary)}</td>
                      <td className="px-5 py-4">
                        <span className={cn(
                          'text-xs font-bold px-2.5 py-1 rounded-xl backdrop-blur-md border inline-flex items-center gap-1',
                          stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                            stat.trend === 'down' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                              'bg-muted/50 text-muted-foreground border-border/80'
                        )}>
                          {stat.trend === 'up' && <TrendingUp className="h-3 w-3" />}
                          {stat.trend === 'down' && <TrendingDown className="h-3 w-3" />}
                          {stat.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="text-center py-16 bg-background/40 dark:bg-slate-950/40 backdrop-blur-md rounded-3xl border border-border/60">
            <div className="p-4 rounded-3xl bg-primary/10 border border-primary/20 text-primary w-16 h-16 mx-auto flex items-center justify-center mb-3 shadow-inner">
              <Globe className="h-8 w-8" />
            </div>
            <h4 className="font-bold text-lg text-foreground">No countries found</h4>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your search query or region filters.</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default CountryStats;