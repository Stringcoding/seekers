import { createClient } from '@/lib/supabase/server';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { Pagination } from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
import { MapPin, Globe } from 'lucide-react';
import Link from 'next/link';

interface CountryJobsPageProps {
  params: Promise<{
    country: string;
  }>;
  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
  }>;
}

export default async function CountryJobsPage({
  params,
  searchParams,
}: CountryJobsPageProps) {
  const { country } = await params;
  const { page = '1', category, sort = 'featured', remote } = await searchParams;

  const countryName = getCountryName(country) || country;
  const countryFlag = getCountryFlag(country) || '🌍';
  const currentPage = parseInt(page, 10) || 1;
  const ITEMS_PER_PAGE = 12;

  const supabase = await createClient();

  // Build query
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
    .or(`countries.cs.{${country}},is_worldwide.eq.true`);

  // Apply filters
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

  if (remote === 'true') {
    query = query.eq('is_remote', true);
  }

  // Sorting
  if (sort === 'latest') {
    query = query.order('posted_at', { ascending: false });
  } else if (sort === 'salary') {
    query = query.order('salary_max', { ascending: false });
  } else {
    query = query.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
  }

  // Pagination
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;
  query = query.range(from, to);

  const { data: jobs, count, error } = await query;

  const totalPages = Math.ceil((count || 0) / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              AI Jobs in {countryFlag} {countryName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {count || 0} opportunities available {countryName === 'Worldwide' ? 'globally' : }
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <JobFilters />
        </div>

        {/* Results */}
        {jobs && jobs.length > 0 ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination currentPage={currentPage} totalPages={totalPages} />
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-border/60 bg-card p-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Globe className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-foreground">
              No jobs found for {countryName}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              We couldn't find any AI jobs currently available {countryName === 'Worldwide' ? 'globally' : }.
              Try adjusting your filters or check back later.
            </p>
            <Link
              href="/jobs/worldwide"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md transition-all"
            >
              Browse Worldwide Jobs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
