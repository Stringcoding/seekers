// app/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobSearch } from '@/components/jobs/job-search';
import { JobCard } from '@/components/jobs/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

import {
  getDetectedCountry,
  getCountryPreference,
} from '@/lib/actions/country/get-detected-country';

import {
  getCountryBySlug,
  getCountryFlag,
  getCountryName,
  getCountrySlug,
} from '@/lib/utils/country';

import { CountrySelector } from '@/components/country/country-selector';

import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  Globe2,
  Layers3,
  Mail,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';

export const revalidate = 5;

/* ============================================================
   TYPES & CONSTANTS
============================================================ */

interface PageProps {
  searchParams?: Promise<{
    category?: string;
    type?: string;
    q?: string;
    sort?: string;
    page?: string;
    remote?: string;
    country?: string;
  }>;
}

interface Stats {
  total_jobs: number;
  active_jobs: number;
  featured_jobs: number;
  urgent_jobs: number;
  total_companies: number;
  active_companies: number;
  total_applications: number;
  total_users: number;
  new_jobs_today: number;
  one_time_gigs: number;
  remote_jobs: number;
  countries: number;
  talent_pool_count: number;
}

interface NormalizedCountry {
  code: string;
  name: string;
  flag: string;
  slug: string;
}

const ITEMS_PER_PAGE = 7;

const SALARY_TYPE_SUFFIX: Record<string, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

/* ============================================================
   HELPERS
============================================================ */

function getSalarySuffix(type?: string | null): string {
  if (!type) return '';
  return SALARY_TYPE_SUFFIX[type] || '';
}

function formatSalary(
  currency?: string | null,
  min?: number | null,
  max?: number | null,
  type?: string | null,
): string {
  if (min == null && max == null) return 'Competitive';

  const symbol = currency || '$';
  const suffix = getSalarySuffix(type);

  if (min != null && max != null) {
    return `${symbol}${Number(min).toLocaleString()} – ${symbol}${Number(max).toLocaleString()}${suffix}`;
  }
  if (min != null) {
    return `${symbol}${Number(min).toLocaleString()}+${suffix}`;
  }
  return `Up to ${symbol}${Number(max).toLocaleString()}${suffix}`;
}

function formatPostedDate(date?: string | null): string {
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

function normalizeCountryCode(value?: string | null): string | null {
  if (!value) return null;
  const normalized = value.trim();
  if (!normalized) return null;

  if (normalized.toUpperCase() === 'WW' || normalized.toLowerCase() === 'worldwide') {
    return 'WW';
  }

  if (/^[A-Za-z]{2}$/.test(normalized)) {
    const code = normalized.toUpperCase();
    if (getCountryName(code)) return code;
  }

  try {
    const country = getCountryBySlug(normalized.toLowerCase());
    if (country?.code) return String(country.code).toUpperCase();
  } catch {}

  return null;
}

function buildCountry(countryCode: string | null | undefined): NormalizedCountry {
  const normalizedCode = countryCode?.toUpperCase() || 'WW';

  if (normalizedCode === 'WW') {
    return { code: 'WW', name: 'Worldwide', flag: '🌎', slug: 'worldwide' };
  }

  const name = getCountryName(normalizedCode) || 'Worldwide';
  const flag = getCountryFlag(normalizedCode) || '🌎';
  let slug = 'worldwide';

  try {
    slug = getCountrySlug(normalizedCode) || name.toLowerCase().replace(/\s+/g, '-');
  } catch {
    slug = name.toLowerCase().replace(/\s+/g, '-');
  }

  return { code: normalizedCode, name, flag, slug };
}

function transformJobForCard(job: any) {
  let companyData = job?.companies;
  if (Array.isArray(companyData)) companyData = companyData[0] || null;

  const salaryMin = job?.salary_min != null ? Number(job.salary_min) : null;
  const salaryMax = job?.salary_max != null ? Number(job.salary_max) : null;
  const salaryCurrency = job?.salary_currency || '$';
  const salaryType = job?.salary_type || null;

  return {
    id: job?.id,
    title: job?.title || 'Untitled opportunity',
    slug: job?.slug || job?.id,
    company: companyData?.name || job?.company_name || 'Partner Company',
    companyLogo: companyData?.logo_url || job?.company_logo || undefined,
    companyVerified: Boolean(companyData?.is_verified ?? job?.company_verified),
    location: job?.location || 'Remote',
    salary: formatSalary(salaryCurrency, salaryMin, salaryMax, salaryType),
    salaryMin: salaryMin != null ? salaryMin : undefined,
    salaryMax: salaryMax != null ? salaryMax : undefined,
    salaryCurrency,
    salaryType,
    postedAt: job?.posted_at || null,
    postedTime: formatPostedDate(job?.posted_at),
    type: job?.employment_type || 'contract',
    employment_type: job?.employment_type || 'contract',
    category: job?.category || ['AI Training'],
    isFeatured: Boolean(job?.is_featured),
    isRemote: Boolean(job?.is_remote),
    isUrgent: Boolean(job?.is_urgent),
    isWorldwide: Boolean(job?.is_worldwide),
    countries: Array.isArray(job?.countries) ? job.countries : [],
    experienceLevel: job?.experience_level || undefined,
    company_name: companyData?.name || job?.company_name || 'Partner Company',
    company_logo: companyData?.logo_url || job?.company_logo || null,
  };
}

function applyCountryFilter(query: any, countryCode: string) {
  if (!countryCode || countryCode === 'WW') return query;
  return query.or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);
}

function buildHomeUrl(
  params: {
    category?: string;
    type?: string;
    q?: string;
    sort?: string;
    remote?: string;
    country?: string;
  },
  overrides: Record<string, string>,
): string {
  const urlParams = new URLSearchParams();
  if (params.category) urlParams.set('category', params.category);
  if (params.type) urlParams.set('type', params.type);
  if (params.q) urlParams.set('q', params.q);
  if (params.sort) urlParams.set('sort', params.sort);
  if (params.remote) urlParams.set('remote', params.remote);
  if (params.country) urlParams.set('country', params.country);

  Object.entries(overrides).forEach(([key, value]) => {
    if (value) urlParams.set(key, value);
    else urlParams.delete(key);
  });

  const query = urlParams.toString();
  return query ? `/?${query}` : '/';
}

/* ============================================================
   PREMIUM JOB FEED
============================================================ */

async function JobFeed({
  searchParams,
  newJobsToday,
  countryCode,
  countryName,
}: {
  searchParams?: PageProps['searchParams'];
  newJobsToday: number;
  countryCode: string;
  countryName: string;
}) {
  const params = (await searchParams) || {};
  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const currentQuery = params.q || '';
  const currentSort = params.sort || 'featured';
  const currentRemote = params.remote || '';
  const currentCountry = params.country || '';
  
  const parsedPage = Number.parseInt(params.page || '1', 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const supabase = await createClient();
  let jobsList: any[] = [];
  let totalFilteredJobs = 0;

  const requestedCountry = normalizeCountryCode(currentCountry);
  const effectiveCountry = requestedCountry || countryCode;

  // 🟢 FETCH GLOBAL SETTINGS
  const { data: settings } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .single();

  const globalArrangement = settings?.job_arrangement || 'latest';
  const shuffleSeed = settings?.shuffle_seed || 1;

  const hasFilters = currentCategory || currentType || currentQuery || currentRemote;
  const from = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    if (hasFilters) {
      // Standard Query for Filtered Results
      let jobsQuery = supabase
        .from('jobs')
        .select(
          `
            id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
            is_remote, location, is_featured, is_urgent, posted_at, countries, is_worldwide,
            description, experience_level, category,
            companies ( name, slug, logo_url, is_verified )
          `,
          { count: 'exact' },
        )
        .eq('is_active', true)
        .eq('status', 'published');

      jobsQuery = applyCountryFilter(jobsQuery, effectiveCountry);

      if (currentCategory) {
        const { data: matchedCategory } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', currentCategory)
          .maybeSingle();

        if (matchedCategory?.id) {
          const { data: categoryJobs } = await supabase
            .from('job_categories')
            .select('job_id')
            .eq('category_id', matchedCategory.id);

          const jobIds = categoryJobs?.map((job) => job.job_id).filter(Boolean) || [];
          if (jobIds.length > 0) {
            jobsQuery = jobsQuery.in('id', jobIds);
          } else {
            jobsQuery = jobsQuery.eq('id', '00000000-0000-0000-0000-000000000000');
          }
        } else {
          jobsQuery = jobsQuery.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      }

      if (currentType) jobsQuery = jobsQuery.eq('employment_type', currentType);
      if (currentRemote === 'true') jobsQuery = jobsQuery.eq('is_remote', true);

      if (currentQuery.trim()) {
        const safeQuery = currentQuery.trim().replace(/[%_]/g, '').replace(/,/g, ' ').slice(0, 100);
        if (safeQuery) {
          jobsQuery = jobsQuery.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
        }
      }

      if (currentSort === 'latest') {
        jobsQuery = jobsQuery.order('posted_at', { ascending: false });
      } else if (currentSort === 'salary') {
        jobsQuery = jobsQuery.order('salary_max', { ascending: false, nullsFirst: false }).order('posted_at', { ascending: false });
      } else {
        switch (globalArrangement) {
          case 'oldest': jobsQuery = jobsQuery.order('posted_at', { ascending: true }); break;
          case 'updated': jobsQuery = jobsQuery.order('updated_at', { ascending: false }); break;
          default: jobsQuery = jobsQuery.order('posted_at', { ascending: false });
        }
      }

      const to = from + ITEMS_PER_PAGE - 1;
      const { data, count, error } = await jobsQuery.range(from, to);
      
      if (!error) {
        jobsList = (data || []).map(transformJobForCard);
        totalFilteredJobs = count || 0;
      }
    } else {
      // 🟢 RPC for Deterministic Sorting (Random, Mix, Latest)
      // Using the correct p_ parameter names
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_sorted_jobs', {
        p_arrangement: currentSort === 'latest' ? 'latest' : globalArrangement,
        p_seed: shuffleSeed,
        p_offset: from,
        p_limit: ITEMS_PER_PAGE,
        p_country: effectiveCountry === 'WW' ? null : effectiveCountry,
        p_category_id: null,
        p_employment_type: currentType || null,
        p_remote: currentRemote === 'true' ? true : null,
        p_search: currentQuery || null,
        p_featured: null,
      });

      if (rpcError) {
        console.error('[RPC ERROR]:', rpcError);
        throw new Error(`Failed to load sorted jobs: ${rpcError.message}`);
      }

      // Fetch total count separately
      let countQuery = supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published');
      countQuery = applyCountryFilter(countQuery, effectiveCountry);
      const { count } = await countQuery;
      totalFilteredJobs = count || 0;

      // Fetch companies to attach to jobs
      const jobIds = rpcData?.map((j: any) => j.id) || [];
      const { data: companiesData } = await supabase.from('jobs').select('id, companies(name, slug, logo_url, is_verified)').in('id', jobIds);
      const companyMap = new Map(companiesData?.map((c: any) => [c.id, c.companies]));

      jobsList = (rpcData || []).map((job: any) => transformJobForCard({
        ...job,
        companies: companyMap.get(job.id) || null
      }));
    }
  } catch (error) {
    console.error('JobFeed error:', error);
  }

  const totalPages = Math.ceil(totalFilteredJobs / ITEMS_PER_PAGE);
  const buildUrl = (overrides: Record<string, string>) => buildHomeUrl(params, overrides);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
              Live marketplace
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-gray-900 sm:text-3xl">
            Explore AI opportunities
          </h2>
          <p className="mt-1.5 text-sm text-gray-600">
            {totalFilteredJobs.toLocaleString()} opportunities available
            {countryName ? ` for ${countryName}` : ''}
            {newJobsToday > 0 && (
              <span className="ml-2 font-semibold text-blue-600">· {newJobsToday} new today</span>
            )}
          </p>
        </div>

        <div className="flex items-center rounded-xl border border-blue-100 bg-white p-1 shadow-sm">
          {[
            ['featured', 'Featured'],
            ['latest', 'Latest'],
            ['salary', 'Top pay'],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={buildUrl({ sort: value, page: '1' })}
              className={cn(
                'rounded-lg px-3 py-2 text-xs font-bold transition-all',
                currentSort === value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600',
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {jobsList.length > 0 ? (
        <div className="space-y-3">
          {jobsList.map((job) => (
            <div
              key={job.id}
              className="group rounded-2xl border border-blue-100/60 bg-white transition-all duration-200 hover:border-blue-300 hover:shadow-md"
            >
              <JobCard job={job} viewMode="list" className="border-0 shadow-none" showSave={false} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Search className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-black text-gray-900">No opportunities found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            Try changing your search, category, country or employment type.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-blue-600 transition hover:bg-blue-50"
          >
            Reset filters
          </Link>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-7 flex flex-col gap-4 border-t border-blue-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-600">
            Showing{' '}
            <strong className="text-gray-900">
              {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalFilteredJobs)}–
              {Math.min(currentPage * ITEMS_PER_PAGE, totalFilteredJobs)}
            </strong>{' '}
            of <strong className="text-gray-900">{totalFilteredJobs}</strong>
          </p>

          <div className="flex items-center gap-1.5">
            <Link
              href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
              aria-disabled={currentPage <= 1}
              className={cn(
                'rounded-lg border px-3 py-2 text-xs font-bold',
                currentPage <= 1
                  ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400'
                  : 'border-blue-200 text-gray-700 hover:border-blue-400 hover:text-blue-600',
              )}
            >
              Previous
            </Link>

            {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
              let pageNumber = index + 1;
              if (totalPages > 5) {
                if (currentPage > 3 && currentPage < totalPages - 2) {
                  pageNumber = currentPage - 2 + index;
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + index;
                }
              }

              return (
                <Link
                  key={pageNumber}
                  href={buildUrl({ page: String(pageNumber) })}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold transition',
                    currentPage === pageNumber
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-blue-200 text-gray-700 hover:border-blue-400 hover:text-blue-600',
                  )}
                >
                  {pageNumber}
                </Link>
              );
            })}

            <Link
              href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
              aria-disabled={currentPage >= totalPages}
              className={cn(
                'rounded-lg border px-3 py-2 text-xs font-bold',
                currentPage >= totalPages
                  ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400'
                  : 'border-blue-200 text-gray-700 hover:border-blue-400 hover:text-blue-600',
              )}
            >
              Next
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function JobFeedSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-20 animate-pulse rounded-2xl bg-blue-50/50" />
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-40 animate-pulse rounded-2xl bg-blue-50/50" />
      ))}
    </div>
  );
}

/* ============================================================
   TRUSTED PLATFORMS
============================================================ */

function Platforms({ companies }: { companies: any[] }) {
  return (
    <section className="border-y border-blue-100/60 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">Trusted platforms</p>
              <p className="text-[10px] text-gray-500">Companies hiring through AI Seeker</p>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-blue-100 lg:block" />

          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto scrollbar-none">
            {companies.map((company) => (
              <Link
                key={company.id}
                href={`/companies/${company.slug}`}
                className="group flex shrink-0 items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2 transition hover:border-blue-400 hover:bg-blue-50/40"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-blue-50 text-xs font-black text-blue-600">
                  {company.logo_url ? (
                    <Image
                      src={company.logo_url}
                      alt={company.name}
                      width={28}
                      height={28}
                      className="h-full w-full object-cover"
                      unoptimized
                    />
                  ) : (
                    company.name?.charAt(0)?.toUpperCase()
                  )}
                </span>
                <span className="text-xs font-bold text-gray-800">{company.name}</span>
                {company.is_verified && <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />}
              </Link>
            ))}
          </div>

          <Link
            href="/companies"
            className="hidden shrink-0 items-center gap-1 text-xs font-bold text-blue-600 hover:underline lg:flex"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

export default async function HomePage({ searchParams }: PageProps) {
  const params = (await searchParams) || {};
  const currentCategory = params.category || '';
  const currentType = params.type || '';
  const supabase = await createClient();

  let resolvedCountryCode = 'WW';
  try {
    const detected = await getDetectedCountry();
    const preference = await getCountryPreference();
    const urlCountry = normalizeCountryCode(params.country);

    resolvedCountryCode =
      urlCountry ||
      normalizeCountryCode(preference?.countryCode) ||
      normalizeCountryCode(detected?.code) ||
      'WW';
  } catch {
    resolvedCountryCode = 'WW';
  }

  const userCountry = buildCountry(resolvedCountryCode);
  const userCountryCode = userCountry.code;
  const userCountryName = userCountry.name;
  const userCountrySlug = userCountry.slug;

  // 🟢 FETCH GLOBAL SETTINGS
  const { data: settings } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .single();

  const globalArrangement = settings?.job_arrangement || 'latest';

  let countryJobs: any[] = [];
  let countryJobCount = 0;
  let worldwideJobs: any[] = [];
  let worldwideJobCount = 0;
  let countryCategories: any[] = [];

  try {
    const countryQuery = supabase
      .from('jobs')
      .select(
        `
          id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
          is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries,
          companies ( name, slug, logo_url, is_verified )
        `,
        { count: 'exact' },
      )
      .eq('is_active', true)
      .eq('status', 'published')
      .or(`countries.cs.{${userCountryCode}},is_worldwide.eq.true`);

    let sortedCountryQuery = countryQuery;
    switch (globalArrangement) {
      case 'oldest': sortedCountryQuery = countryQuery.order('posted_at', { ascending: true }); break;
      case 'updated': sortedCountryQuery = countryQuery.order('updated_at', { ascending: false }); break;
      default: sortedCountryQuery = countryQuery.order('posted_at', { ascending: false });
    }

    const { data: countryData, count: countryCount } = await sortedCountryQuery.limit(8);

    countryJobs = (countryData || []).map(transformJobForCard);
    countryJobCount = countryCount || 0;

    const worldwideQuery = supabase
      .from('jobs')
      .select(
        `
          id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
          is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries,
          companies ( name, slug, logo_url, is_verified )
        `,
        { count: 'exact' },
      )
      .eq('is_active', true)
      .eq('status', 'published')
      .eq('is_worldwide', true);

    let sortedWorldwideQuery = worldwideQuery;
    switch (globalArrangement) {
      case 'oldest': sortedWorldwideQuery = worldwideQuery.order('posted_at', { ascending: true }); break;
      case 'updated': sortedWorldwideQuery = worldwideQuery.order('updated_at', { ascending: false }); break;
      default: sortedWorldwideQuery = worldwideQuery.order('posted_at', { ascending: false });
    }

    const { data: worldwideData, count: worldwideCount } = await sortedWorldwideQuery.limit(4);

    worldwideJobs = (worldwideData || []).map(transformJobForCard);
    worldwideJobCount = worldwideCount || 0;
  } catch (error) {
    console.error('Country data error:', error);
  }

  let stats: Stats = {
    total_jobs: 0,
    active_jobs: 0,
    featured_jobs: 0,
    urgent_jobs: 0,
    total_companies: 0,
    active_companies: 0,
    total_applications: 0,
    total_users: 0,
    new_jobs_today: 0,
    one_time_gigs: 0,
    remote_jobs: 0,
    countries: 0,
    talent_pool_count: 0,
  };

  try {
    const [
      totalJobsResult,
      featuredJobsResult,
      urgentJobsResult,
      remoteJobsResult,
      gigsResult,
      companiesResult,
      applicationsResult,
      usersResult,
      talentPoolResult,
      newJobsResult,
    ] = await Promise.all([
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published'),
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_featured', true),
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_urgent', true),
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_remote', true),
      supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('employment_type', 'one-time-gig'),
      supabase.from('companies').select('*', { count: 'exact', head: true }),
      supabase.from('applications').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('talent_pool_entries').select('*', { count: 'exact', head: true }).eq('is_active', true),
      (() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').gte('posted_at', today.toISOString());
      })(),
    ]);

    stats = {
      total_jobs: totalJobsResult.count || 0,
      active_jobs: totalJobsResult.count || 0,
      featured_jobs: featuredJobsResult.count || 0,
      urgent_jobs: urgentJobsResult.count || 0,
      total_companies: companiesResult.count || 0,
      active_companies: companiesResult.count || 0,
      total_applications: applicationsResult.count || 0,
      total_users: usersResult.count || 0,
      new_jobs_today: newJobsResult.count || 0,
      one_time_gigs: gigsResult.count || 0,
      remote_jobs: remoteJobsResult.count || 0,
      countries: 10,
      talent_pool_count: talentPoolResult.count || 0,
    };
  } catch (error) {
    console.error('Stats error:', error);
  }

  let displayCategories: any[] = [];
  try {
    const { data } = await supabase
      .from('categories')
      .select('id, name, slug, icon, is_featured, sort_order')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(10);
    displayCategories = data || [];
  } catch (error) {
    console.error('Categories error:', error);
  }

  let companies: any[] = [];
  try {
    const { data } = await supabase
      .from('companies')
      .select('id, name, slug, logo_url, is_verified')
      .eq('is_verified', true);
    companies = data || [];
  } catch (error) {
    console.error('Companies error:', error);
  }

  let featuredJobs: any[] = [];
  try {
    let featuredQuery = supabase
      .from('jobs')
      .select(
        `
          id, title, slug, company_id, employment_type, salary_min, salary_max, salary_currency, salary_type,
          is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries, description,
          experience_level, category,
          companies ( name, slug, logo_url, is_verified )
        `,
      )
      .eq('is_active', true)
      .eq('status', 'published')
      .eq('is_featured', true);

    featuredQuery = applyCountryFilter(featuredQuery, userCountryCode);
    
    // 🟢 APPLY GLOBAL SORT TO FEATURED
    let sortedFeaturedQuery = featuredQuery;
    switch (globalArrangement) {
      case 'oldest': sortedFeaturedQuery = featuredQuery.order('posted_at', { ascending: true }); break;
      case 'updated': sortedFeaturedQuery = featuredQuery.order('updated_at', { ascending: false }); break;
      default: sortedFeaturedQuery = featuredQuery.order('posted_at', { ascending: false });
    }

    const { data } = await sortedFeaturedQuery.limit(6);
    featuredJobs = (data || []).map(transformJobForCard);
  } catch (error) {
    console.error('Featured jobs error:', error);
  }

  const buildUrl = (overrides: Record<string, string>) => buildHomeUrl(params, overrides);

  return (
    <main className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white">
      {/* ANNOUNCEMENT */}
      <div className="border-b border-blue-100 bg-blue-50/40">
        <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-center gap-2 px-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-100/60 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            Live
          </span>
          <span className="text-xs font-medium text-gray-600">
            {stats.new_jobs_today > 0
              ? `${stats.new_jobs_today} new AI opportunities added today`
              : 'Discover verified AI opportunities'}
          </span>
          <Link href="/jobs" className="hidden text-xs font-bold text-blue-600 hover:underline sm:block">
            Explore
          </Link>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-blue-100/60 bg-gradient-to-b from-blue-50/30 to-white">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1 shadow-sm">
              <CountrySelector variant="default" />
              <span className="text-[10px] font-semibold text-gray-500">matched to you</span>
            </div>

            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-blue-600">
              AI WORK MARKETPLACE
            </p>

            <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-black leading-[1.02] tracking-tight text-gray-900 sm:text-5xl lg:text-7xl">
              Find AI work that{' '}
              <span className="text-blue-600 underline decoration-blue-200 decoration-wavy underline-offset-8">
                actually fits you.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base lg:text-lg">
              Discover AI training, evaluation, data annotation, writing and expert opportunities based on where you can actually work.
            </p>

            {/* ✅ Primary Search Container (Cleaned up - no overlap) */}
            <div className="mx-auto mt-8 max-w-3xl">
              <div className="rounded-2xl border border-blue-200 bg-white p-1.5 shadow-xl shadow-blue-600/5">
                <JobSearch />
              </div>
            </div>

            {/* Popular Categories */}
            <div className="mt-5 flex justify-center">
              <div className="flex max-w-full gap-2 overflow-x-auto scrollbar-none">
                {displayCategories.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    href={buildUrl({ category: category.slug, page: '1' })}
                    className={cn(
                      'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition shadow-sm',
                      currentCategory === category.slug
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-blue-100 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600',
                    )}
                  >
                    {category.icon && <span>{category.icon}</span>}
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Hero Metrics */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 divide-x divide-y sm:divide-y-0 divide-blue-100 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm sm:grid-cols-4">
            {[
              { value: countryJobCount, label: userCountryCode === 'WW' ? 'Worldwide jobs' : `${userCountryName} jobs` },
              { value: worldwideJobCount, label: 'Worldwide' },
              { value: stats.active_companies, label: 'Platforms' },
              { value: stats.new_jobs_today, label: 'New today' },
            ].map((item) => (
              <div key={item.label} className="px-4 py-4 text-center sm:py-5">
                <div className="text-xl font-black tracking-tight text-blue-600 sm:text-2xl">
                  {item.value.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUSTED PLATFORMS */}
      <Platforms companies={companies} />

      {/* COUNTRY JOBS */}
      <section className="border-b border-blue-100/60 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                <MapPin className="h-3.5 w-3.5" />
                YOUR MARKET
              </div>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">
                {userCountryCode === 'WW' ? 'Worldwide AI jobs' : `Jobs for ${userCountryName}`}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                {userCountryCode === 'WW' ? 'Explore AI opportunities from around the world.' : 'Opportunities you may be eligible to apply for.'}
              </p>
            </div>
            <Link
              href={userCountryCode === 'WW' ? '/jobs/worldwide' : `/jobs/${userCountrySlug}`}
              className="hidden items-center gap-1 text-xs font-bold text-blue-600 hover:underline sm:flex"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {countryJobs.length > 0 ? (
            <div className="space-y-3">
              {countryJobs.map((job) => (
                <div
                  key={job.id}
                  className="group rounded-2xl border border-blue-100 bg-white transition-all hover:border-blue-300 hover:shadow-md"
                >
                  <JobCard job={job} viewMode="list" className="border-0 shadow-none" showSave={false} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-blue-200 px-6 py-14 text-center bg-blue-50/20">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Globe2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-black text-gray-900">No local opportunities yet</h3>
              <p className="mt-1 text-sm text-gray-600">Explore worldwide opportunities instead.</p>
              <Link
                href="/jobs/worldwide"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                Browse worldwide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FEATURED JOBS */}
      {featuredJobs.length > 0 && (
        <section className="border-b border-blue-100/60 bg-blue-50/20">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  EDITOR&apos;S PICKS
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">
                  Featured opportunities
                </h2>
                <p className="mt-1 text-sm text-gray-600">Hand-picked opportunities worth a closer look.</p>
              </div>
              <Link href="/jobs?featured=true" className="hidden items-center gap-1 text-xs font-bold text-blue-600 hover:underline sm:flex">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs.slice(0, 6).map((job: any) => (
                <Link key={job.id} href={`/jobs/${job.slug}`} className="group">
                  <article className="h-full rounded-2xl border border-blue-100 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50 text-sm font-black text-blue-600">
                          {job.companyLogo ? (
                            <Image src={job.companyLogo} alt={job.company || 'Company'} width={44} height={44} className="h-full w-full object-cover" unoptimized />
                          ) : (
                            job.company?.charAt(0)?.toUpperCase() || 'C'
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-gray-500">{job.company}</p>
                          <h3 className="mt-0.5 line-clamp-2 text-sm font-black leading-tight text-gray-900 group-hover:text-blue-600">
                            {job.title}
                          </h3>
                        </div>
                      </div>
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-blue-700">
                        Featured
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                        {job.isRemote ? 'Remote' : job.location || 'On-site'}
                      </span>
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-bold capitalize text-gray-700">
                        {job.type?.replace(/-/g, ' ') || 'Contract'}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-blue-50 pt-4">
                      <span className="text-sm font-black text-gray-900">
                        {formatSalary(job.salaryCurrency, job.salaryMin, job.salaryMax, job.salaryType)}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-bold text-blue-600 group-hover:translate-x-0.5 transition">
                        View <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* EXPLORE ALL JOBS SECTION WITH SIDEBAR */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50/20 p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                  <Layers3 className="h-3.5 w-3.5" />
                  BROWSE BY TYPE
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900">Latest opportunities</h2>
                <p className="mt-1 text-sm text-gray-600">Filter by employment type or jump into the full marketplace.</p>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-black text-white shadow-sm transition hover:bg-blue-700"
              >
                Open job marketplace <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-blue-100 pt-5">
              {[['All', ''], ['Contract', 'contract'], ['One-time gigs', 'one-time-gig'], ['Full-time', 'full-time'], ['Remote', 'remote']].map(
                ([label, value]) => {
                  const active = value === 'remote' ? params.remote === 'true' : currentType === value;
                  const href = value === 'remote' ? buildUrl({ remote: active ? '' : 'true', page: '1' }) : buildUrl({ type: value, page: '1' });

                  return (
                    <Link
                      key={label}
                      href={href}
                      className={cn(
                        'rounded-full border px-3.5 py-2 text-xs font-bold transition shadow-sm',
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-blue-100 bg-white text-gray-700 hover:border-blue-300 hover:text-blue-600',
                      )}
                    >
                      {label}
                    </Link>
                  );
                },
              )}
            </div>
          </div>

          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0">
              <Suspense fallback={<JobFeedSkeleton />}>
                <JobFeed searchParams={searchParams} newJobsToday={stats.new_jobs_today} countryCode={userCountryCode} countryName={userCountryName} />
              </Suspense>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-6 space-y-4">
                <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-gray-900">AI Seeker</h3>
                      <p className="text-[10px] text-gray-500">AI work marketplace</p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-5 text-gray-600">
                    One focused place to discover AI training, evaluation, annotation and expert work.
                  </p>
                  <div className="mt-4 space-y-2">
                    {['Location-aware discovery', 'Verified companies', 'Fresh opportunities'].map((item) => (
                      <div key={item} className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <Check className="h-3.5 w-3.5 text-blue-600" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* TALENT POOL SECTION */}
      <section className="border-t border-blue-100/60 bg-blue-50/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-blue-200 bg-blue-600 px-6 py-8 text-white shadow-lg sm:px-8 lg:px-10">
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-100">
                  <Users className="h-4 w-4" />
                  AI TALENT NETWORK
                </div>
                <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  Put your AI skills in front of opportunity.
                </h2>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Join the AI Seeker talent pool and become discoverable for relevant AI work.
                </p>
                <p className="mt-4 text-xs font-bold text-blue-200">
                  <span className="text-white font-black">{stats.talent_pool_count.toLocaleString()}+</span> specialists already joined
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href="/talent-pool"
                  className="rounded-xl border border-blue-400 bg-blue-700/50 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  Browse talent
                </Link>
                <Link
                  href="/dashboard/talent-pool"
                  className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-blue-600 transition hover:bg-blue-50 shadow-sm"
                >
                  Join talent pool <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      
    </main>
  );
}
