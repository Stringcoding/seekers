'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  MapPin,
  DollarSign,
  Clock,
  Zap,
  Eye,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// ============================================
// TYPES
// ============================================

export interface FeaturedJob {
  id: string;
  title: string;
  slug: string;
  company: string;
  companySlug?: string;
  companyLogo?: string;
  location: string;
  isRemote?: boolean;
  salary?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryType?: string;
  type: string;
  category: string[];
  postedTime?: string;
  postedAt?: string;
  views?: number;
  applications?: number;
  isUrgent?: boolean;
  isNew?: boolean;
  description?: string;
}

export interface FeaturedJobsProps {
  limit?: number;
  title?: string;
  subtitle?: string;
  className?: string;
  showViewAll?: boolean;
  variant?: 'default' | 'compact' | 'minimal';
  featured?: boolean;
  country?: string;
}

// ============================================
// COMPONENT
// ============================================

export const FeaturedJobs = ({
  limit = 3,
  title = 'Featured Opportunities',
  subtitle = 'Hand-picked roles from top AI and tech pioneers',
  className,
  showViewAll = true,
  variant = 'default',
  featured = true,
  country
}: FeaturedJobsProps) => {
  const { addError, addSuccess } = useToast();
  const supabase = createClient();

  const [jobs, setJobs] = useState<FeaturedJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('jobs')
          .select(`
            id,
            title,
            slug,
            company_id,
            location,
            salary,
            salary_min,
            salary_max,
            salary_currency,
            salary_type,
            posted_at,
            employment_type,
            is_remote,
            is_featured,
            is_urgent,
            description,
            companies (
              name,
              slug,
              logo_url
            )
          `)
          .eq('is_active', true);

        // Apply featured filter
        if (featured) {
          query = query.eq('is_featured', true);
        }

        // Apply country filter
        if (country) {
          query = query.contains('countries', [country]);
        }

        // Order by featured first, then newest
        query = query
          .order('is_featured', { ascending: false })
          .order('posted_at', { ascending: false })
          .limit(limit);

        const { data, error } = await query;

        if (error) throw error;

        // Fetch categories and application counts for each job
        const jobsWithDetails = await Promise.all(
          (data || []).map(async (job: any) => {
            // Get categories
            const { data: categoryData } = await supabase
              .from('job_categories')
              .select(`
                categories (
                  name
                )
              `)
              .eq('job_id', job.id);

            const categories = categoryData?.map((item: any) => item.categories?.name).filter(Boolean) || ['General'];

            // Get application count
            const { count: appCount } = await supabase
              .from('applications')
              .select('*', { count: 'exact', head: true })
              .eq('job_id', job.id);

            // Get view count
            const { count: viewCount } = await supabase
              .from('user_activity')
              .select('*', { count: 'exact', head: true })
              .eq('entity_id', job.id)
              .eq('entity_type', 'job');

            // Format salary
            let salaryDisplay = 'Competitive';
            if (job.salary) {
              salaryDisplay = job.salary;
            } else if (job.salary_min && job.salary_max) {
              const currency = job.salary_currency || '$';
              salaryDisplay = `${currency}${job.salary_min.toLocaleString()} - ${currency}${job.salary_max.toLocaleString()}`;
            }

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

            // Determine if job is new (posted in last 24 hours)
            const isNew = diffMs < 24 * 60 * 60 * 1000;

            return {
              id: job.id,
              title: job.title,
              slug: job.slug,
              company: job.companies?.name || 'Unknown Company',
              companySlug: job.companies?.slug || '',
              companyLogo: job.companies?.logo_url || undefined,
              location: job.location || 'Remote',
              isRemote: job.is_remote || false,
              salary: salaryDisplay,
              salaryMin: job.salary_min,
              salaryMax: job.salary_max,
              salaryCurrency: job.salary_currency || 'USD',
              salaryType: job.salary_type || 'hourly',
              type: job.employment_type || 'contract',
              category: categories,
              postedTime: postedTime,
              postedAt: job.posted_at,
              views: viewCount || 0,
              applications: appCount || 0,
              isUrgent: job.is_urgent || false,
              isNew: isNew,
              description: job.description || `Join ${job.companies?.name || 'a leading AI company'} as a ${job.title}.`
            };
          })
        );

        setJobs(jobsWithDetails);

      } catch (error: any) {
        console.error('Error fetching featured jobs:', error);
        addError('Failed to load featured jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [limit, featured, country, supabase, addError]);

  // Glass Badge Styling for Job Types
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'contract': 'bg-blue-500/10 text-blue-400 border-blue-500/30 backdrop-blur-md',
      'full-time': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 backdrop-blur-md',
      'one-time-gig': 'bg-amber-500/10 text-amber-400 border-amber-500/30 backdrop-blur-md',
      'part-time': 'bg-purple-500/10 text-purple-400 border-purple-500/30 backdrop-blur-md',
      'freelance': 'bg-pink-500/10 text-pink-400 border-pink-500/30 backdrop-blur-md',
    };
    return colors[type as keyof typeof colors] || colors['contract'];
  };

  // Format salary
  const formatSalary = (job: FeaturedJob) => {
    if (job.salary) return job.salary;
    if (job.salaryMin && job.salaryMax) {
      return `${job.salaryCurrency || '$'}${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`;
    }
    return 'Competitive';
  };

  // Get salary type label
  const getSalaryTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'hourly': '/hr',
      'yearly': '/yr',
      'monthly': '/mo',
      'per-project': '/project',
      'per-task': '/task',
    };
    return labels[type as keyof typeof labels] || '';
  };

  // Glass Skeleton Loading State
  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-40 rounded-lg bg-white/10 backdrop-blur-md" />
            <Skeleton className="h-4 w-60 rounded-md bg-white/10 backdrop-blur-md" />
          </div>
          <Skeleton className="h-10 w-28 rounded-xl bg-white/10 backdrop-blur-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="p-6 rounded-2xl border border-white/10 bg-card/20 backdrop-blur-xl space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-xl bg-white/10" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4 bg-white/10" />
                  <Skeleton className="h-3 w-1/2 bg-white/10" />
                </div>
              </div>
              <Skeleton className="h-12 w-full bg-white/10 rounded-lg" />
              <div className="flex justify-between pt-2">
                <Skeleton className="h-4 w-20 bg-white/10" />
                <Skeleton className="h-4 w-16 bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (jobs.length === 0) return null;

  // COMPACT VARIANT
  if (variant === 'compact') {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            <h3 className="font-bold text-lg text-foreground drop-shadow-sm">{title}</h3>
          </div>
          {showViewAll && (
            <Link href="/jobs">
              <Button variant="ghost" size="sm" className="gap-1.5 text-primary hover:text-primary hover:bg-white/10 backdrop-blur-md border border-transparent hover:border-white/10 rounded-xl">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.slug || job.id}`}>
              <Card className="p-4 bg-card/30 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 hover:border-primary/50 shadow-md hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-300 rounded-2xl group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {job.title}
                    </h4>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{job.company}</p>
                  </div>
                  {job.isUrgent && (
                    <Badge variant="destructive" className="gap-1 bg-rose-500/20 text-rose-400 border-rose-500/30 backdrop-blur-md text-[10px] px-2 py-0.5 animate-pulse">
                      <Zap className="h-2.5 w-2.5" />
                      Urgent
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-primary/70" />
                    {job.isRemote ? 'Remote' : job.location}
                  </span>
                  <span className="flex items-center gap-1 font-medium text-foreground/90">
                    <DollarSign className="h-3 w-3 text-emerald-400" />
                    {formatSalary(job)}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // MINIMAL VARIANT
  if (variant === 'minimal') {
    return (
      <div className={cn('space-y-2.5', className)}>
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.slug || job.id}`}>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-card/20 dark:bg-black/20 backdrop-blur-xl border border-white/10 hover:border-primary/40 hover:bg-card/40 transition-all group">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0 shadow-inner">
                  {job.company ? job.company.charAt(0) : 'J'}
                </div>
                <div className="min-w-0">
                  <p className="font-medium group-hover:text-primary transition-colors text-sm truncate">
                    {job.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{job.company} • {job.isRemote ? 'Remote' : job.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <Badge className={cn('text-[11px] px-2.5 py-0.5 rounded-lg border', getTypeColor(job.type))}>
                  {job.type ? job.type.replace('-', ' ') : 'Job'}
                </Badge>
                <span className="text-sm font-semibold text-primary">{formatSalary(job)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    );
  }

  // DEFAULT VARIANT
  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 backdrop-blur-md">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground drop-shadow-sm">{title}</h2>
          </div>
          <p className="text-muted-foreground text-sm mt-1.5">{subtitle}</p>
        </div>
        {showViewAll && (
          <Link href="/jobs">
            <Button variant="outline" className="gap-2 bg-card/30 dark:bg-black/20 backdrop-blur-xl border-white/20 dark:border-white/10 hover:border-primary/50 hover:bg-white/10 rounded-xl transition-all shadow-sm">
              View All Opportunities
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      {/* Glass Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.slug || job.id}`}>
            <Card
              className={cn(
                'p-5 bg-card/30 dark:bg-black/30 backdrop-blur-2xl border border-white/20 dark:border-white/10',
                'hover:border-primary/50 hover:shadow-[0_10px_30px_rgba(59,130,246,0.15)] transition-all duration-300',
                'rounded-2xl group flex flex-col justify-between h-full relative overflow-hidden',
                'hover:-translate-y-1'
              )}
            >
              {/* Subtle Ambient Glare */}
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none group-hover:bg-primary/20 transition-all" />

              <div>
                {/* Header: Company Avatar & Badges */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-white/20 flex items-center justify-center text-primary font-bold text-base flex-shrink-0 shadow-inner backdrop-blur-md">
                      {job.company ? job.company.charAt(0) : 'J'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors truncate">
                        {job.title}
                      </h3>
                      <p className="text-xs font-medium text-muted-foreground truncate">{job.company}</p>
                    </div>
                  </div>
                  {job.isUrgent && (
                    <Badge variant="destructive" className="gap-1 bg-rose-500/20 text-rose-400 border-rose-500/30 backdrop-blur-md text-[10px] px-2 py-0.5 animate-pulse flex-shrink-0">
                      <Zap className="h-2.5 w-2.5" />
                      Urgent
                    </Badge>
                  )}
                </div>

                {/* Categories & Type Chips */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {job.category && job.category.slice(0, 2).map((cat: string) => (
                    <Badge key={cat} variant="secondary" className="bg-white/10 dark:bg-white/5 border border-white/10 backdrop-blur-md text-[11px] text-foreground/80 font-normal">
                      {cat}
                    </Badge>
                  ))}
                  {job.category && job.category.length > 2 && (
                    <Badge variant="outline" className="bg-white/5 border-white/10 backdrop-blur-md text-[11px]">
                      +{job.category.length - 2}
                    </Badge>
                  )}
                  {job.isRemote && (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 backdrop-blur-md text-[11px] gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Remote
                    </Badge>
                  )}
                  <Badge className={cn('border text-[11px]', getTypeColor(job.type))}>
                    {job.type ? job.type.replace('-', ' ') : 'Contract'}
                  </Badge>
                </div>

                {/* Description */}
                {job.description && (
                  <p className="text-xs text-muted-foreground/90 line-clamp-2 mb-4 leading-relaxed">
                    {job.description}
                  </p>
                )}

                {/* Location & Salary Info */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground/80 font-medium mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-primary/70" />
                    {job.isRemote ? 'Remote' : job.location}
                  </span>
                  <span className="flex items-center gap-1 text-foreground/90 font-semibold">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                    {formatSalary(job)}
                    <span className="text-muted-foreground font-normal">{getSalaryTypeLabel(job.salaryType)}</span>
                  </span>
                </div>
              </div>

              {/* Glass Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  {job.postedTime && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 opacity-70" />
                      {job.postedTime}
                    </span>
                  )}
                  {job.views !== undefined && (
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3 opacity-70" />
                      {job.views}
                    </span>
                  )}
                  {job.applications !== undefined && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 opacity-70" />
                      {job.applications}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Apply Now
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default FeaturedJobs;