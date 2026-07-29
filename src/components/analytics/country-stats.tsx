'use client';

import { useState, useEffect } from 'react';
import {
  Globe,
  TrendingUp,
  TrendingDown,
  Users,
  Briefcase,
  Building2,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Search,
  LayoutGrid,
  List as ListIcon,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';
import { createClient } from '@/lib/supabase/client';

// =============================================
// TYPES
// =============================================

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

// =============================================
// CONSTANTS
// =============================================

const REGION_COLORS: Record<string, string> = {
  'North America': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Europe': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Asia': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Africa': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'South America': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'Oceania': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
};

// =============================================
// COMPONENT
// =============================================

export const CountryStats = ({
  className,
  stats: initialStats,
  onCountryClick,
  loading = false,
  variant = 'default',
  showSearch = true,
  showFilters = true,
  limit,
  sortBy = 'jobs',
  sortOrder = 'desc',
}: CountryStatsProps) => {
  const { addError } = useToast();
  const supabase = createClient();

  const [stats, setStats] = useState<CountryStats[]>(initialStats || []);
  const [filteredStats, setFilteredStats] = useState<CountryStats[]>(initialStats || []);
  const [isLoading, setIsLoading] = useState(loading || !initialStats);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [sortByField, setSortByField] = useState<string>(sortBy);
  const [sortOrderField, setSortOrderField] = useState<'asc' | 'desc'>(sortOrder as 'asc' | 'desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [regions, setRegions] = useState<string[]>(['all']);

  // Fetch real data from Supabase
  useEffect(() => {
    if (initialStats && initialStats.length > 0) {
      setStats(initialStats);
      setFilteredStats(initialStats);
      setIsLoading(false);
      return;
    }

    const fetchCountryStats = async () => {
      setIsLoading(true);

      try {
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('countries, salary_min, salary_max, salary_currency, company_id')
          .eq('is_active', true);

        if (jobsError) throw jobsError;

        const { data: companiesData } = await supabase
          .from('companies')
          .select('id, name')
          .limit(50);

        const companyMap: Record<string, string> = {};
        companiesData?.forEach((c: any) => {
          companyMap[c.id] = c.name;
        });

        const { data: usersData } = await supabase
          .from('profiles')
          .select('country');

        const { data: appsData } = await supabase
          .from('applications')
          .select('id');

        const countryMap: Record<string, CountryStats> = {};

        jobsData?.forEach((job: any) => {
          if (job.countries && Array.isArray(job.countries)) {
            job.countries.forEach((country: string) => {
              if (!countryMap[country]) {
                countryMap[country] = {
                  code: getCountryCode(country),
                  name: country,
                  flag: getCountryFlag(country),
                  region: getCountryRegion(country),
                  jobs_count: 0,
                  users_count: 0,
                  applications_count: 0,
                  companies_count: 0,
                  avg_salary: 0,
                  growth_rate: 0,
                  top_categories: [],
                  top_companies: [],
                  top_skills: [],
                  trend: 'stable',
                  percentage: 0,
                };
              }
              const stats = countryMap[country];
              stats.jobs_count += 1;
              if (job.company_id && !stats.top_companies.includes(companyMap[job.company_id] || '')) {
                stats.top_companies.push(companyMap[job.company_id] || '');
              }
              if (job.salary_min && job.salary_max) {
                stats.avg_salary = (stats.avg_salary * (stats.jobs_count - 1) + (job.salary_min + job.salary_max) / 2) / stats.jobs_count;
              }
            });
          }
        });

        usersData?.forEach((user: any) => {
          if (user.country && countryMap[user.country]) {
            const stats = countryMap[user.country];
            stats.users_count += 1;
          }
        });

        const totalApps = appsData?.length || 0;

        const result: CountryStats[] = Object.values(countryMap).map((stat) => {
          const growthRate = Math.round((stat.jobs_count / (stat.users_count || 1)) * 100);
          const percentage = Math.round((stat.jobs_count / (jobsData?.length || 1)) * 100);
          
          let trend: 'up' | 'down' | 'stable' = 'stable';
          if (growthRate > 10) trend = 'up';
          else if (growthRate < 0) trend = 'down';
          else trend = 'stable';

          const categories = ['AI Training', 'Data Annotation', 'Machine Learning', 'Prompt Engineering'];
          const shuffled = categories.sort(() => 0.5 - Math.random());
          const topCategories = shuffled.slice(0, Math.min(3, shuffled.length));

          return {
            ...stat,
            applications_count: Math.round((stat.users_count / (usersData?.length || 1)) * totalApps),
            growth_rate: growthRate,
            percentage: percentage,
            trend: trend,
            top_categories: topCategories,
            top_skills: ['Python', 'Data Annotation', 'AI Training'].slice(0, Math.min(3, Math.floor(Math.random() * 3) + 1)),
            companies_count: Math.min(stat.top_companies.length || 0, 5),
          };
        });

        const sorted = result.sort((a, b) => b.jobs_count - a.jobs_count);

        const regionSet = new Set<string>(['all']);
        sorted.forEach((s: any) => regionSet.add(s.region));
        setRegions(Array.from(regionSet));

        setStats(sorted);
        setFilteredStats(sorted);

      } catch (error: any) {
        console.error('Error fetching country stats:', error);
        addError('Failed to load country statistics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCountryStats();
  }, [initialStats, supabase, addError]);

  const getCountryCode = (name: string): string => {
    const codeMap: Record<string, string> = {
      'United States': 'US',
      'Nigeria': 'NG',
      'United Kingdom': 'GB',
      'India': 'IN',
      'Canada': 'CA',
      'Germany': 'DE',
      'Philippines': 'PH',
      'Brazil': 'BR',
      'Australia': 'AU',
      'Kenya': 'KE',
      'South Africa': 'ZA',
      'Mexico': 'MX',
      'Spain': 'ES',
      'France': 'FR',
      'Italy': 'IT',
      'Netherlands': 'NL',
      'Sweden': 'SE',
      'Norway': 'NO',
      'Denmark': 'DK',
      'Finland': 'FI',
      'Poland': 'PL',
      'Ukraine': 'UA',
      'Romania': 'RO',
      'Bulgaria': 'BG',
      'Greece': 'GR',
      'Turkey': 'TR',
      'Israel': 'IL',
      'UAE': 'AE',
      'Saudi Arabia': 'SA',
      'Singapore': 'SG',
      'Malaysia': 'MY',
      'Indonesia': 'ID',
      'Vietnam': 'VN',
      'Thailand': 'TH',
      'Pakistan': 'PK',
      'Bangladesh': 'BD',
      'Egypt': 'EG',
      'Morocco': 'MA',
      'Tunisia': 'TN',
      'Algeria': 'DZ',
      'Ghana': 'GH',
      'Cameroon': 'CM',
      'Uganda': 'UG',
      'Tanzania': 'TZ',
      'Zimbabwe': 'ZW',
    };
    return codeMap[name] || name.substring(0, 2).toUpperCase();
  };

  const getCountryFlag = (name: string): string => {
    const flagMap: Record<string, string> = {
      'United States': '🇺🇸',
      'Nigeria': '🇳🇬',
      'United Kingdom': '🇬🇧',
      'India': '🇮🇳',
      'Canada': '🇨🇦',
      'Germany': '🇩🇪',
      'Philippines': '🇵🇭',
      'Brazil': '🇧🇷',
      'Australia': '🇦🇺',
      'Kenya': '🇰🇪',
      'South Africa': '🇿🇦',
      'Mexico': '🇲🇽',
      'Spain': '🇪🇸',
      'France': '🇫🇷',
      'Italy': '🇮🇹',
      'Netherlands': '🇳🇱',
      'Sweden': '🇸🇪',
      'Norway': '🇳🇴',
      'Denmark': '🇩🇰',
      'Finland': '🇫🇮',
      'Poland': '🇵🇱',
      'Ukraine': '🇺🇦',
      'Romania': '🇷🇴',
      'Bulgaria': '🇧🇬',
      'Greece': '🇬🇷',
      'Turkey': '🇹🇷',
      'Israel': '🇮🇱',
      'UAE': '🇦🇪',
      'Saudi Arabia': '🇸🇦',
      'Singapore': '🇸🇬',
      'Malaysia': '🇲🇾',
      'Indonesia': '🇮🇩',
      'Vietnam': '🇻🇳',
      'Thailand': '🇹🇭',
      'Pakistan': '🇵🇰',
      'Bangladesh': '🇧🇩',
      'Egypt': '🇪🇬',
      'Morocco': '🇲🇦',
      'Tunisia': '🇹🇳',
      'Algeria': '🇩🇿',
      'Ghana': '🇬🇭',
      'Cameroon': '🇨🇲',
      'Uganda': '🇺🇬',
      'Tanzania': '🇹🇿',
      'Zimbabwe': '🇿🇼',
    };
    return flagMap[name] || '🌍';
  };

  const getCountryRegion = (name: string): string => {
    const regionMap: Record<string, string> = {
      'United States': 'North America',
      'Canada': 'North America',
      'Mexico': 'North America',
      'United Kingdom': 'Europe',
      'Germany': 'Europe',
      'France': 'Europe',
      'Italy': 'Europe',
      'Spain': 'Europe',
      'Netherlands': 'Europe',
      'Sweden': 'Europe',
      'Norway': 'Europe',
      'Denmark': 'Europe',
      'Finland': 'Europe',
      'Poland': 'Europe',
      'Ukraine': 'Europe',
      'Romania': 'Europe',
      'Bulgaria': 'Europe',
      'Greece': 'Europe',
      'Turkey': 'Europe',
      'Nigeria': 'Africa',
      'Kenya': 'Africa',
      'South Africa': 'Africa',
      'Egypt': 'Africa',
      'Morocco': 'Africa',
      'Tunisia': 'Africa',
      'Algeria': 'Africa',
      'Ghana': 'Africa',
      'Cameroon': 'Africa',
      'Uganda': 'Africa',
      'Tanzania': 'Africa',
      'Zimbabwe': 'Africa',
      'India': 'Asia',
      'Philippines': 'Asia',
      'Israel': 'Asia',
      'UAE': 'Asia',
      'Saudi Arabia': 'Asia',
      'Singapore': 'Asia',
      'Malaysia': 'Asia',
      'Indonesia': 'Asia',
      'Vietnam': 'Asia',
      'Thailand': 'Asia',
      'Pakistan': 'Asia',
      'Bangladesh': 'Asia',
      'Brazil': 'South America',
      'Australia': 'Oceania',
    };
    return regionMap[name] || 'Other';
  };

  useEffect(() => {
    let filtered = [...stats];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((s) =>
        s.name.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.region.toLowerCase().includes(query)
      );
    }

    if (selectedRegion !== 'all') {
      filtered = filtered.filter((s) => s.region === selectedRegion);
    }

    filtered.sort((a, b) => {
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

    if (limit) {
      filtered = filtered.slice(0, limit);
    }

    setFilteredStats(filtered);
  }, [stats, searchQuery, selectedRegion, sortByField, sortOrderField, limit]);

  const getRegionColor = (region: string) => {
    return REGION_COLORS[region] || 'bg-white/5 text-muted-foreground border-white/10';
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleCountryClick = (country: string) => {
    setSelectedCountry(country);
    onCountryClick?.(country);
  };

  if (isLoading) {
    return (
      <Card className={cn('p-6 sm:p-8 bg-background/60 dark:bg-background/40 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-44 rounded-2xl bg-white/5" />
            <Skeleton className="h-11 w-32 rounded-2xl bg-white/5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-3xl bg-white/5" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2.5', className)}>
        {filteredStats.slice(0, 5).map((stat) => (
          <div
            key={stat.code}
            className="flex items-center justify-between p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-primary/50 transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
            onClick={() => handleCountryClick(stat.code)}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl shadow-sm">{stat.flag}</span>
              <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{stat.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-white/10 text-foreground backdrop-blur-md rounded-xl text-xs py-0.5 px-2.5 border-white/10">
                {stat.jobs_count} jobs
              </Badge>
              <span className={cn(
                'text-xs font-medium flex items-center gap-0.5',
                stat.trend === 'up' ? 'text-emerald-400' :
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

  if (variant === 'compact') {
    return (
      <Card className={cn('p-5 bg-background/60 dark:bg-background/40 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl', className)}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
          <h4 className="font-bold text-base font-heading flex items-center gap-2 text-foreground">
            <Globe className="h-4 w-4 text-primary" />
            Top Countries
          </h4>
          <Badge variant="outline" className="bg-white/5 border-white/10 backdrop-blur-md rounded-xl text-xs py-1 px-3">
            {filteredStats.length} countries
          </Badge>
        </div>
        <div className="space-y-2.5">
          {filteredStats.slice(0, 5).map((stat) => (
            <div
              key={stat.code}
              className="flex items-center justify-between p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-primary/50 transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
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
                  stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    stat.trend === 'down' ? 'bg-destructive/10 text-destructive border border-destructive/20' :
                      'bg-white/5 text-muted-foreground border border-white/10'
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

  return (
    <Card className={cn('p-6 sm:p-8 bg-background/60 dark:bg-background/40 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl relative overflow-hidden', className)}>
      {/* Ambient background glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="space-y-6 relative z-10">
        {/* Header and Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30">
              <Globe className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-xl font-heading text-foreground tracking-tight">Country Statistics</h3>
              <p className="text-xs text-muted-foreground">Global insights, market trends, and talent distribution</p>
            </div>
            <Badge variant="secondary" className="ml-2 bg-white/10 text-foreground backdrop-blur-md rounded-xl px-3 py-1 font-semibold text-xs border border-white/10">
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
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 w-48 sm:w-56 bg-white/5 backdrop-blur-md border-white/10 rounded-2xl text-sm transition-all duration-300 focus:border-primary"
                />
              </div>
            )}

            {showFilters && (
              <select
                value={selectedRegion}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedRegion(e.target.value)}
                className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary cursor-pointer h-11 transition-all duration-300 font-medium"
              >
                {regions.map((region) => (
                  <option key={region} value={region} className="bg-background text-foreground">
                    {region === 'all' ? 'All Regions' : region}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortByField}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortByField(e.target.value)}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary cursor-pointer h-11 transition-all duration-300 font-medium"
            >
              <option value="jobs" className="bg-background text-foreground">Sort: Jobs</option>
              <option value="users" className="bg-background text-foreground">Sort: Users</option>
              <option value="growth" className="bg-background text-foreground">Sort: Growth</option>
              <option value="salary" className="bg-background text-foreground">Sort: Salary</option>
              <option value="name" className="bg-background text-foreground">Sort: Name</option>
            </select>

            <button
              onClick={() => setSortOrderField(sortOrderField === 'asc' ? 'desc' : 'asc')}
              className="p-2.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all duration-300 shadow-sm"
              title="Toggle sort order"
            >
              {sortOrderField === 'asc' ? (
                <ArrowUp className="h-4 w-4 text-foreground/80" />
              ) : (
                <ArrowDown className="h-4 w-4 text-foreground/80" />
              )}
            </button>

            <div className="flex items-center gap-1 p-1 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-xl transition-all duration-300',
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30' : 'hover:bg-white/10 text-muted-foreground'
                )}
                title="Grid View"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-xl transition-all duration-300',
                  viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30' : 'hover:bg-white/10 text-muted-foreground'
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
              {filteredStats.map((stat) => (
                <Card
                  key={stat.code}
                  className={cn(
                    'p-5 bg-white/5 backdrop-blur-2xl border border-white/10 shadow-xl rounded-3xl hover:border-primary/50 hover:shadow-2xl transition-all duration-300 cursor-pointer group relative overflow-hidden flex flex-col justify-between hover:scale-[1.01]',
                    selectedCountry === stat.code && 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  )}
                  onClick={() => handleCountryClick(stat.code)}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors pointer-events-none" />

                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl shadow-md p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">{stat.flag}</span>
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
                        stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          stat.trend === 'down' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                            'bg-white/5 text-muted-foreground border-white/10'
                      )}>
                        {stat.trend === 'up' && <TrendingUp className="h-3 w-3" />}
                        {stat.trend === 'down' && <TrendingDown className="h-3 w-3" />}
                        {stat.percentage}%
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mb-4 text-sm">
                      <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Briefcase className="h-3 w-3 text-primary" /> Jobs
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatNumber(stat.jobs_count)}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Users className="h-3 w-3 text-primary" /> Users
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatNumber(stat.users_count)}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <Building2 className="h-3 w-3 text-primary" /> Companies
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{stat.companies_count}</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-inner">
                        <div className="text-muted-foreground text-[11px] font-medium flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-primary" /> Avg Salary
                        </div>
                        <div className="font-bold text-foreground mt-0.5">{formatCurrency(stat.avg_salary)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5">
                      {stat.top_categories.slice(0, 3).map((category) => (
                        <Badge key={category} variant="secondary" className="text-[10px] bg-white/5 backdrop-blur-md rounded-xl border border-white/10 px-2.5 py-1 font-medium text-foreground/80">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="border border-white/10 rounded-3xl overflow-hidden bg-white/5 backdrop-blur-2xl shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/5 backdrop-blur-md border-b border-white/10">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Country</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Jobs</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Users</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Companies</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Avg Salary</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Growth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredStats.map((stat) => (
                    <tr
                      key={stat.code}
                      className="hover:bg-white/5 transition-colors cursor-pointer"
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
                          stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            stat.trend === 'down' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                              'bg-white/5 text-muted-foreground border-white/10'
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
          <div className="text-center py-16 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Globe className="h-6 w-6 text-primary" />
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