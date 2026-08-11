import { createClient } from '@/lib/supabase/server';
import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { Pagination } from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Globe,
  MapPin,
  ArrowLeft,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  Briefcase,
  Building2,
  Zap,
  TrendingUp,
  Users,
  Award
} from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Metadata } from 'next';

// ============================================================
// TYPES
// ============================================================

interface WorldwideJobsPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
    type?: string;
    q?: string;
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

// ============================================================
// METADATA GENERATION
// ============================================================

export const metadata: Metadata = {
  title: '🌍 Worldwide AI Jobs | AI Seeker',
  description: 'Discover remote AI training, data annotation, and machine learning jobs available worldwide. Global AI opportunities from top platforms with no country restrictions.',
  keywords: [
    'worldwide AI jobs',
    'global remote jobs',
    'AI training worldwide',
    'data annotation global',
    'machine learning jobs',
    'remote AI careers',
    'international AI jobs',
    'work from anywhere',
  ],
  openGraph: {
    title: '🌍 Worldwide AI Jobs',
    description: 'Discover remote AI training, data annotation, and machine learning jobs available worldwide. Global AI opportunities from top platforms.',
    url: 'https://aiseeker.com/jobs/worldwide',
    type: 'website',
    images: [
      {
        url: '/Seekers.jpg',
        width: 1200,
        height: 630,
        alt: 'Worldwide AI Jobs',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '🌍 Worldwide AI Jobs',
    description: 'Discover remote AI training, data annotation, and machine learning jobs available worldwide.',
    images: ['/Seekers.jpg'],
  },
  alternates: {
    canonical: 'https://aiseeker.com/jobs/worldwide',
  },
};

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 120;

// ============================================================
// LOADING SKELETON
// ============================================================

function JobsSkeleton() {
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
// MAIN COMPONENT
// ============================================================

export default async function WorldwideJobsPage({
  searchParams,
}: WorldwideJobsPageProps) {
  const {
    page = '1',
    category,
    sort = 'featured',
    remote,
    type,
    q,
  } = await searchParams;

  const currentPage = parseInt(page, 10) || 1;
  const ITEMS_PER_PAGE = 12;
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  const supabase = await createClient();

  // ============================================================
  // Build query - Worldwide jobs only
  // ============================================================

  let query = supabase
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
    .eq('is_worldwide', true);

  // ============================================================
  // Apply filters
  // ============================================================

  // Category filter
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
        query = query.in('id', jobIds);
      } else {
        query = query.eq('id', '00000000-0000-0000-0000-000000000000');
      }
    }
  }

  // Remote filter (all worldwide jobs are remote, but keep filter for consistency)
  if (remote === 'true') {
    query = query.eq('is_remote', true);
  }

  // Employment type filter
  if (type) {
    query = query.eq('employment_type', type);
  }

  // Search query
  if (q && q.trim()) {
    const safeQuery = q.trim().replace(/[%_]/g, '').slice(0, 100);
    if (safeQuery) {
      query = query.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
    }
  }

  // ============================================================
  // Apply sorting
  // ============================================================

  if (sort === 'latest') {
    query = query.order('posted_at', { ascending: false });
  } else if (sort === 'salary') {
    query = query.order('salary_max', { ascending: false, nullsFirst: false });
  } else {
    // Default: featured first, then posted date
    query = query
      .order('is_featured', { ascending: false })
      .order('posted_at', { ascending: false });
  }

  // ============================================================
  // Apply pagination
  // ============================================================

  query = query.range(from, to);

  // ============================================================
  // Execute query
  // ============================================================

  const { data: jobs, count, error } = await query;

  if (error) {
    console.error('❌ Worldwide jobs query error:', error);
    throw new Error('Failed to load worldwide jobs');
  }

  const totalJobs = count || 0;
  const totalPages = Math.ceil(totalJobs / ITEMS_PER_PAGE);

  // ============================================================
  // Get additional stats
  // ============================================================

  // Get total worldwide jobs count (for stats)
  const { count: totalWorldwideJobs } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  // Get companies with worldwide jobs
  const { data: companyJobs } = await supabase
    .from('jobs')
    .select('company_id')
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  const uniqueCompanies = new Set(companyJobs?.map((j) => j.company_id).filter(Boolean) || []);

  // Get job type distribution
  const { data: typeData } = await supabase
    .from('jobs')
    .select('employment_type')
    .eq('is_active', true)
    .eq('status', 'published')
    .eq('is_worldwide', true);

  const typeCounts: Record<string, number> = {};
  typeData?.forEach((job) => {
    if (job.employment_type) {
      typeCounts[job.employment_type] = (typeCounts[job.employment_type] || 0) + 1;
    }
  });

  // ============================================================
  // Transform jobs for display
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
      isWorldwide: true,
      countries: [],
      experienceLevel: undefined,
    };
  });

  // ============================================================
  // Build URL helper
  // ============================================================

  const buildUrl = (overrideParams: Record<string, string | undefined>) => {
    const urlParams = new URLSearchParams();

    if (category) urlParams.set('category', category);
    if (sort && sort !== 'featured') urlParams.set('sort', sort);
    if (remote) urlParams.set('remote', remote);
    if (type) urlParams.set('type', type);
    if (q) urlParams.set('q', q);

    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
      else urlParams.delete(key);
    });

    const queryString = urlParams.toString();
    return queryString ? `?${queryString}` : '';
  };

  // ============================================================
  // Render
  // ============================================================

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="border-b border-border/50 bg-gradient-to-br from-blue-500/[0.05] via-transparent to-purple-500/[0.05]">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
          {/* Back Button */}
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all jobs
          </Link>

          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-3xl lg:h-16 lg:w-16">
              🌍
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                Worldwide AI Jobs
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="font-bold text-foreground">
                  {totalWorldwideJobs?.toLocaleString() || 0} global opportunities
                </span>
                <span className="text-border">•</span>
                <span>
                  🌍 Open to applicants worldwide
                </span>
                <span className="text-border">•</span>
                <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] font-bold">
                  <Globe className="h-3 w-3 mr-1" />
                  No country restrictions
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <div className="border-b border-border/50 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
            <StatBadge
              icon={Briefcase}
              label="Total Jobs"
              value={totalWorldwideJobs || 0}
            />
            <StatBadge
              icon={Building2}
              label="Companies"
              value={uniqueCompanies.size}
            />
            <StatBadge
              icon={Globe}
              label="Remote Roles"
              value={totalWorldwideJobs || 0}
            />
            <StatBadge
              icon={Zap}
              label="Urgent"
              value={jobs?.filter((j: any) => j.is_urgent).length || 0}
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
                <JobFilters
                  currentCategory={category || undefined}
                  currentSort={sort}
                  currentRemote={remote === 'true'}
                  currentType={type || undefined}
                />
              </div>

              {/* Worldwide Info */}
              <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <h4 className="text-sm font-black text-foreground">Global Opportunities</h4>
                </div>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>No country restrictions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>Remote-first positions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>Global timezone friendly</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>International teams</span>
                  </li>
                </ul>
              </div>

              {/* Trust Badge */}
              <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-5">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="text-xs font-black uppercase tracking-wider text-primary">Verified</span>
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                  All worldwide jobs are verified and open to international applicants with no location restrictions.
                </p>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="min-w-0">
            {/* Mobile Filter Toggle */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-9 text-xs font-bold">
                  <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                  Filters
                </Button>
                {(category || remote || type) && (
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

            {/* Sort Options */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
              <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-card p-1">
                {[
                  ['featured', 'Featured'],
                  ['latest', 'Latest'],
                  ['salary', 'Top Pay'],
                ].map(([value, label]) => {
                  const isActive = sort === value;
                  return (
                    <Link
                      key={value}
                      href={buildUrl({ sort: value, page: '1' })}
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

              {/* Desktop job count */}
              <div className="hidden text-sm text-muted-foreground lg:block">
                Showing <span className="font-bold text-foreground">{Math.min(totalJobs, ITEMS_PER_PAGE)}</span> of{' '}
                <span className="font-bold text-foreground">{totalJobs.toLocaleString()}</span> worldwide jobs
              </div>
            </div>

            {/* Jobs Grid */}
            <Suspense fallback={<JobsSkeleton />}>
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
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-4xl">
                    🌍
                  </div>
                  <h3 className="text-lg font-black text-foreground">No worldwide jobs found</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    We couldn't find any global AI opportunities right now. Check back later or explore country-specific jobs.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/jobs">
                      <Button variant="outline" className="rounded-xl text-sm font-bold">
                        <Briefcase className="mr-2 h-4 w-4" />
                        Browse All Jobs
                      </Button>
                    </Link>
                    <Link href="/categories">
                      <Button className="rounded-xl text-sm font-bold">
                        <Filter className="mr-2 h-4 w-4" />
                        Browse Categories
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
                    {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalJobs)}–
                    {Math.min(currentPage * ITEMS_PER_PAGE, totalJobs)}
                  </span>{' '}
                  of{' '}
                  <span className="font-bold text-foreground">{totalJobs.toLocaleString()}</span>{' '}
                  worldwide jobs
                </p>

                <div className="flex items-center gap-2">
                  <Link
                    href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${currentPage <= 1
                        ? 'pointer-events-none border-border/30 text-muted-foreground opacity-40'
                        : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                      }`}
                  >
                    Previous
                  </Link>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                    let pageNumber: number;
                    if (totalPages <= 5) {
                      pageNumber = index + 1;
                    } else if (currentPage <= 3) {
                      pageNumber = index + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + index;
                    } else {
                      pageNumber = currentPage - 2 + index;
                    }

                    return (
                      <Link
                        key={pageNumber}
                        href={buildUrl({ page: String(pageNumber) })}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-black transition-all ${currentPage === pageNumber
                            ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                            : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5'
                          }`}
                      >
                        {pageNumber}
                      </Link>
                    );
                  })}

                  <Link
                    href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${currentPage >= totalPages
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

      {/* Why Worldwide Section */}
      <section className="border-t border-border/50 bg-muted/[0.08]">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">
          <h2 className="text-center text-2xl font-black tracking-tight mb-8">
            Why Choose Worldwide AI Jobs?
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Globe,
                title: 'No Location Limits',
                description: 'Apply from anywhere in the world with no country restrictions.',
              },
              {
                icon: TrendingUp,
                title: 'Global Opportunities',
                description: 'Access the best AI jobs from companies around the world.',
              },
              {
                icon: Users,
                title: 'International Teams',
                description: 'Work with diverse, global teams across multiple timezones.',
              },
              {
                icon: Award,
                title: 'Verified Employers',
                description: 'All opportunities are from vetted AI platforms and companies.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border/60 bg-card p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <item.icon className="h-6 w-6" />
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