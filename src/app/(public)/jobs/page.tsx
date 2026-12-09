// src/app/(public)/jobs/page.tsx

import { createClient } from '@/lib/supabase/server';
import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { CountrySelector } from '@/components/country/country-selector';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import {
  getCountryFlag,
  getCountryName,
  getCountrySlug,
} from '@/lib/utils/country';

import { SITE_URL } from '@/lib/constants/site';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';

import {
  Award,
  Briefcase,
  Building2,
  Filter,
  Globe,
  MapPin,
  Sparkles,
  SlidersHorizontal,
  TrendingUp,
  Zap,
  Search,
  X,
} from 'lucide-react';

import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

// ============================================================
// TYPES
// ============================================================

interface AllJobsPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
    type?: string;
    q?: string;
    country?: string;
  }>;
}

interface JobCompany {
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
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
  countries: string[] | null;
  companies: JobCompany | null;
}

type SalaryType =
  | 'hourly'
  | 'yearly'
  | 'monthly'
  | 'per-project'
  | 'per-task';

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 12;

const SALARY_TYPE_SUFFIX: Record<SalaryType, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

const CARD_STYLES =
  'rounded-2xl border border-blue-100 bg-white shadow-sm hover:shadow-md transition-all';

// ============================================================
// HELPERS
// ============================================================

function getSalarySuffix(salaryType?: string | null): string {
  if (!salaryType) return '';
  if (
    salaryType === 'hourly' ||
    salaryType === 'yearly' ||
    salaryType === 'monthly' ||
    salaryType === 'per-project' ||
    salaryType === 'per-task'
  ) {
    return SALARY_TYPE_SUFFIX[salaryType];
  }
  return '';
}

function normalizeSalaryType(salaryType?: string | null): SalaryType | undefined {
  if (
    salaryType === 'hourly' ||
    salaryType === 'yearly' ||
    salaryType === 'monthly' ||
    salaryType === 'per-project' ||
    salaryType === 'per-task'
  ) {
    return salaryType;
  }
  return undefined;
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

function getCountryFromUrl(countryParam?: string): string | null {
  if (!countryParam) return null;
  const normalized = countryParam.trim().toLowerCase();
  if (normalized === 'worldwide') return null;
  if (normalized.length === 2) return normalized.toUpperCase();

  const slugMap: Record<string, string> = {
    nigeria: 'NG',
    'united-states': 'US',
    'united-states-of-america': 'US',
    usa: 'US',
    'united-kingdom': 'GB',
    uk: 'GB',
    canada: 'CA',
    india: 'IN',
    kenya: 'KE',
    ghana: 'GH',
    'south-africa': 'ZA',
    australia: 'AU',
    germany: 'DE',
    philippines: 'PH',
    brazil: 'BR',
  };

  return slugMap[normalized] || null;
}

function isWorldwideCountry(countryParam?: string): boolean {
  return countryParam?.trim().toLowerCase() === 'worldwide';
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  searchParams,
}: AllJobsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const countryParam = params.country;
  const isWorldwide = isWorldwideCountry(countryParam);
  const countryCode = getCountryFromUrl(countryParam);

  const contentMetadata = isWorldwide
    ? {
        title: '🌍 Worldwide AI Jobs',
        description:
          'Browse worldwide AI training, data annotation, machine learning, and remote AI jobs from verified platforms and companies.',
      }
    : countryCode
      ? {
          title: `${getCountryFlag(countryCode) || '🌍'} AI Jobs in ${
            getCountryName(countryCode) || countryCode
          }`,
          description: `Browse AI training, data annotation, machine learning, and remote AI jobs available in ${
            getCountryName(countryCode) || countryCode
          }.`,
        }
      : {
          title: 'AI Jobs',
          description:
            'Browse AI training, data annotation, machine learning, and remote AI jobs personalized to your location.',
        };

  const canonicalPath = isWorldwide
    ? '/jobs?country=worldwide'
    : countryCode
      ? `/jobs?country=${countryParam}`
      : '/jobs';

  const resolved = await resolveMetadata({
    path: '/jobs',
    contentMetadata,
  });

  const finalCanonical = resolved.canonical && !resolved.canonical.endsWith('/jobs')
    ? resolved.canonical
    : `${SITE_URL}${canonicalPath}`;

  return {
    title: resolved.title ?? contentMetadata.title,
    description: resolved.description ?? contentMetadata.description,
    alternates: {
      canonical: finalCanonical,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? contentMetadata.title,
      description:
        resolved.ogDescription ??
        resolved.description ??
        contentMetadata.description,
      url: finalCanonical,
      type: 'website',
      ...(resolved.ogImage ? { images: [{ url: resolved.ogImage }] } : {}),
    },
  };
}

export const revalidate = 120;

// ============================================================
// SKELETON
// ============================================================

function JobsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40 bg-blue-50" />
          <Skeleton className="h-4 w-28 bg-blue-50" />
        </div>
        <Skeleton className="h-9 w-28 rounded-xl bg-blue-50" />
      </div>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className={`${CARD_STYLES} p-5`}>
          <div className="flex gap-4">
            <Skeleton className="h-12 w-12 shrink-0 rounded-xl bg-blue-50" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4 bg-blue-50" />
              <Skeleton className="h-4 w-1/2 bg-blue-50" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// STAT BADGE
// ============================================================

function StatBadge({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white px-4 py-3.5 shadow-sm transition-all hover:border-blue-300 hover:shadow-md">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-sm">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="text-xl font-black tracking-tight text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        <div className="truncate text-[10px] font-black uppercase tracking-wider text-gray-400">
          {label}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COUNTRY INFO CARD
// ============================================================

function CountryInfoCard({
  countryName,
  countryFlag,
  isWorldwide,
}: {
  countryName: string;
  countryFlag: string;
  isWorldwide: boolean;
}) {
  if (isWorldwide) {
    return (
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-sm">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-gray-900">Global Opportunities</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Worldwide eligibility</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5 text-xs font-medium text-gray-600">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-600 font-bold">•</span>
            <span>No country restrictions</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-blue-600 font-bold">•</span>
            <span>Remote-first opportunities</span>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl shadow-sm">
          {countryFlag}
        </div>
        <div>
          <h4 className="text-sm font-black text-gray-900">{countryName}</h4>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Location-aware</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5 text-xs font-medium text-gray-600">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 text-blue-600 font-bold">•</span>
          <span>Jobs eligible in {countryName}</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 text-blue-600 font-bold">•</span>
          <span>Worldwide opportunities included</span>
        </li>
      </ul>
    </div>
  );
}

// ============================================================
// MAIN CONTENT
// ============================================================

async function AllJobsContent({ searchParams }: AllJobsPageProps) {
  const params = await searchParams;
  const {
    page = '1',
    category,
    sort = 'featured',
    remote,
    type,
    q,
    country: countryParam,
  } = params;

  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  const supabase = await createClient();
  const headersList = await headers();
  const userAgent = headersList.get('user-agent') || '';
  const isBot = /bot|crawl|spider|facebook|twitter|googlebot|bingbot|slurp/i.test(userAgent);

  let userCountry = 'NG';
  let userCountryName = 'Nigeria';
  let userCountryFlag = '🇳🇬';

  if (!isBot) {
    try {
      const preference = await getCountryPreference();
      if (preference && !preference.isWorldwide && preference.countryCode) {
        userCountry = preference.countryCode.toUpperCase();
        userCountryName = getCountryName(userCountry) || userCountryName;
        userCountryFlag = getCountryFlag(userCountry) || userCountryFlag;
      }
    } catch (error) {
      console.error('Error getting country preference:', error);
    }
  }

  const isWorldwideFilter = isWorldwideCountry(countryParam);
  const urlCountryCode = isWorldwideFilter ? null : getCountryFromUrl(countryParam);

  const effectiveCountry = urlCountryCode || userCountry;
  const effectiveCountryName = isWorldwideFilter ? 'Worldwide' : getCountryName(effectiveCountry) || userCountryName;
  const effectiveCountryFlag = isWorldwideFilter ? '🌍' : getCountryFlag(effectiveCountry) || userCountryFlag;

  // ----------------------------------------------------------
  // 🟢 FETCH GLOBAL SETTINGS
  // ----------------------------------------------------------
  const { data: settings } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .single();

  const globalArrangement = settings?.job_arrangement || 'latest';
  const shuffleSeed = settings?.shuffle_seed || 1;

  // If the user explicitly clicks a sort tab, we override the global setting
  const effectiveArrangement = sort === 'latest' || sort === 'salary' 
    ? (sort === 'latest' ? 'latest' : 'latest') // Salary sorting handled differently
    : globalArrangement;

  // ----------------------------------------------------------
  // 🟢 FETCH JOBS USING RPC
  // ----------------------------------------------------------
  let typedJobs: JobWithCompany[] = [];
  let totalJobs = 0;

  if (sort === 'salary') {
    // Salary sorting is done natively to handle nulls correctly
    let query = supabase
      .from('jobs')
      .select(`
        id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
        is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries,
        companies ( name, slug, logo_url, is_verified )
      `, { count: 'exact' })
      .eq('is_active', true)
      .eq('status', 'published')
      .order('salary_max', { ascending: false, nullsFirst: false });

    if (isWorldwideFilter) {
      query = query.eq('is_worldwide', true);
    } else {
      query = query.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);
    }

    if (category) {
      const { data: categoryData } = await supabase.from('categories').select('id').eq('slug', category).maybeSingle();
      if (categoryData) {
        const { data: jobCategories } = await supabase.from('job_categories').select('job_id').eq('category_id', categoryData.id);
        const jobIds = jobCategories?.map((item) => item.job_id) || [];
        if (jobIds.length > 0) query = query.in('id', jobIds);
        else query = query.eq('id', '00000000-0000-0000-0000-000000000000');
      }
    }
    if (remote === 'true') query = query.eq('is_remote', true);
    if (type) query = query.eq('employment_type', type);
    if (q?.trim()) {
      const safeQuery = q.trim().replace(/[%_]/g, '').slice(0, 100);
      if (safeQuery) query = query.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw new Error('Failed to load jobs');
    
    typedJobs = (data || []) as unknown as JobWithCompany[];
    totalJobs = count || 0;
  } else {
    // Use the RPC for deterministic sorting (Random, Mix, Latest, Oldest, Updated)
    // Note: The RPC currently doesn't handle the `category`, `remote`, `type`, or `q` filters.
    // If you need those filters to work with RPC, we need to pass them as parameters.
    // For now, we will use the standard query if filters are applied, otherwise RPC.
    
    const hasFilters = category || remote || type || q;
    
    if (hasFilters) {
      // Fallback to standard query if filters are applied
      let query = supabase
        .from('jobs')
        .select(`
          id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
          is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries,
          companies ( name, slug, logo_url, is_verified )
        `, { count: 'exact' })
        .eq('is_active', true)
        .eq('status', 'published');

      if (isWorldwideFilter) query = query.eq('is_worldwide', true);
      else query = query.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);

      if (category) {
        const { data: categoryData } = await supabase.from('categories').select('id').eq('slug', category).maybeSingle();
        if (categoryData) {
          const { data: jobCategories } = await supabase.from('job_categories').select('job_id').eq('category_id', categoryData.id);
          const jobIds = jobCategories?.map((item) => item.job_id) || [];
          if (jobIds.length > 0) query = query.in('id', jobIds);
          else query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      }
      if (remote === 'true') query = query.eq('is_remote', true);
      if (type) query = query.eq('employment_type', type);
      if (q?.trim()) {
        const safeQuery = q.trim().replace(/[%_]/g, '').slice(0, 100);
        if (safeQuery) query = query.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
      }

      switch (effectiveArrangement) {
        case 'oldest': query = query.order('posted_at', { ascending: true }); break;
        case 'updated': query = query.order('updated_at', { ascending: false }); break;
        default: query = query.order('posted_at', { ascending: false });
      }

      const { data, count, error } = await query.range(from, to);
      if (error) throw new Error('Failed to load jobs');
      typedJobs = (data || []) as unknown as JobWithCompany[];
      totalJobs = count || 0;
    } else {
      // No filters: Use RPC for perfect deterministic pagination
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_sorted_jobs', {
        arrangement: effectiveArrangement,
        seed_val: shuffleSeed,
        page_offset: from,
        page_limit: ITEMS_PER_PAGE,
      });

      if (rpcError) {
        console.error('RPC Error:', rpcError);
        throw new Error('Failed to load sorted jobs');
      }

      // Fetch total count separately
      let countQuery = supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published');
      if (isWorldwideFilter) countQuery = countQuery.eq('is_worldwide', true);
      else countQuery = countQuery.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);
      const { count } = await countQuery;
      totalJobs = count || 0;

      // Fetch companies to attach to jobs
      const jobIds = rpcData?.map((j: any) => j.id) || [];
      const { data: companiesData } = await supabase.from('jobs').select('id, companies(name, slug, logo_url, is_verified)').in('id', jobIds);
      const companyMap = new Map(companiesData?.map((c: any) => [c.id, c.companies]));

      typedJobs = (rpcData || []).map((job: any) => ({
        ...job,
        companies: companyMap.get(job.id) || null
      })) as unknown as JobWithCompany[];
    }
  }

  const totalPages = Math.ceil(totalJobs / ITEMS_PER_PAGE);

  // Fetch other stats
  const { count: totalActiveJobs } = await supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published');

  let companyQuery = supabase.from('jobs').select('company_id').eq('is_active', true).eq('status', 'published');
  if (isWorldwideFilter) companyQuery = companyQuery.eq('is_worldwide', true);
  else companyQuery = companyQuery.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);
  const { data: companyJobs } = await companyQuery;
  const uniqueCompanies = new Set(companyJobs?.map((job) => job.company_id).filter(Boolean) || []);

  let remoteQuery = supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_remote', true);
  if (isWorldwideFilter) remoteQuery = remoteQuery.eq('is_worldwide', true);
  else remoteQuery = remoteQuery.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);
  const { count: remoteJobsCount } = await remoteQuery;

  let urgentQuery = supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('status', 'published').eq('is_urgent', true);
  if (isWorldwideFilter) urgentQuery = urgentQuery.eq('is_worldwide', true);
  else urgentQuery = urgentQuery.or(`countries.cs.{${effectiveCountry}},is_worldwide.eq.true`);
  const { count: urgentJobsCount } = await urgentQuery;

  const transformedJobs = typedJobs.map((job) => {
    const salaryCurrency = job.salary_currency || '$';
    const salaryMin = job.salary_min;
    const salaryMax = job.salary_max;
    const normalizedSalaryType = normalizeSalaryType(job.salary_type);
    let salaryDisplay = 'Competitive';

    if (salaryMin != null && salaryMax != null) {
      salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()} - ${salaryCurrency}${salaryMax.toLocaleString()}`;
      if (normalizedSalaryType) salaryDisplay += ` ${getSalarySuffix(normalizedSalaryType)}`;
    } else if (salaryMin != null) {
      salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()}+`;
      if (normalizedSalaryType) salaryDisplay += ` ${getSalarySuffix(normalizedSalaryType)}`;
    } else if (salaryMax != null) {
      salaryDisplay = `Up to ${salaryCurrency}${salaryMax.toLocaleString()}`;
      if (normalizedSalaryType) salaryDisplay += ` ${getSalarySuffix(normalizedSalaryType)}`;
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
      salaryMin: salaryMin ?? undefined,
      salaryMax: salaryMax ?? undefined,
      salaryCurrency,
      salaryType: normalizedSalaryType,
      postedAt: job.posted_at,
      postedTime: formatPostedDate(job.posted_at),
      type: job.employment_type as 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance',
      category: ['AI Training'],
      isFeatured: job.is_featured,
      isRemote: job.is_remote,
      isUrgent: job.is_urgent,
      isWorldwide: job.is_worldwide,
      countries: job.countries || [],
      experienceLevel: undefined,
    };
  });

  const buildUrl = (overrideParams: Record<string, string | undefined>) => {
    const urlParams = new URLSearchParams();
    if (category) urlParams.set('category', category);
    if (sort && sort !== 'featured') urlParams.set('sort', sort);
    if (remote) urlParams.set('remote', remote);
    if (type) urlParams.set('type', type);
    if (q) urlParams.set('q', q);
    if (countryParam) urlParams.set('country', countryParam);

    Object.entries(overrideParams).forEach(([key, value]) => {
      if (value) urlParams.set(key, value);
      else urlParams.delete(key);
    });

    const queryString = urlParams.toString();
    return queryString ? `?${queryString}` : '';
  };

  const pageTitle = isWorldwideFilter ? 'Worldwide AI Jobs' : `AI Jobs in ${effectiveCountryName}`;
  const pageDescription = isWorldwideFilter
    ? 'Discover verified AI opportunities available worldwide.'
    : `Discover AI opportunities available in ${effectiveCountryName}, plus worldwide roles.`;

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-b from-blue-50/40 via-white to-white">
        <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-4xl shadow-sm sm:h-20 sm:w-20">
                {effectiveCountryFlag}
              </div>
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-blue-700">
                    AI Seeker Hub
                  </Badge>
                  <Badge className="rounded-full bg-blue-600 text-[10px] font-black text-white shadow-sm">
                    Live Opportunities
                  </Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                  {pageTitle}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
                  {pageDescription}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                Select your country
              </div>
              <CountrySelector variant="default" />
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-blue-100 bg-blue-50/25">
        <div className="mx-auto max-w-7xl px-4 py-5 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatBadge icon={Briefcase} label="Total Jobs" value={totalActiveJobs || 0} />
            <StatBadge icon={Building2} label="Companies" value={uniqueCompanies.size} />
            <StatBadge icon={Globe} label="Remote Roles" value={remoteJobsCount || 0} />
            <StatBadge icon={Zap} label="Urgent" value={urgentJobsCount || 0} />
          </div>
        </div>
      </section>

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-4 py-7 lg:px-8 lg:py-10">
        <div className="lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[290px_minmax(0,1fr)] xl:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-6 space-y-4">
              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Filter className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-gray-900">Filter Jobs</h2>
                    <p className="text-[10px] text-gray-500">Refine opportunities</p>
                  </div>
                </div>
                <JobFilters />
              </div>

              <CountryInfoCard countryName={effectiveCountryName} countryFlag={effectiveCountryFlag} isWorldwide={isWorldwideFilter} />
            </div>
          </aside>

          <section className="min-w-0">
            {/* SEARCH BAR */}
            <div className="mb-5 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
              <form action="/jobs" method="GET" className="relative flex items-center">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  type="text"
                  name="q"
                  defaultValue={q || ''}
                  placeholder="Search jobs by title, company, or skills..."
                  className="h-11 w-full rounded-xl border border-blue-200 bg-white pl-10 pr-12 text-sm font-medium text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
                />
                {q && (
                  <Link href={buildUrl({ q: undefined, page: '1' })} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900">
                    <X className="h-4 w-4" />
                  </Link>
                )}
              </form>
            </div>

            {/* SORT TABS */}
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-blue-100 bg-white p-1 shadow-sm">
                {[
                  ['featured', 'Featured'],
                  ['latest', 'Latest'],
                  ['salary', 'Top Pay'],
                ].map(([value, label]) => {
                  const active = sort === value;
                  return (
                    <Link
                      key={value}
                      href={buildUrl({ sort: value, page: '1' })}
                      className={[
                        'whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-black transition',
                        active ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600',
                      ].join(' ')}
                    >
                      {label}
                    </Link>
                  );
                })}
              </div>

              <p className="text-xs text-gray-500">
                Showing <span className="font-black text-gray-900">{totalJobs === 0 ? 0 : from + 1}–{Math.min(from + transformedJobs.length, totalJobs)}</span> of <span className="font-black text-gray-900">{totalJobs.toLocaleString()}</span> jobs
              </p>
            </div>

            {/* JOBS LIST */}
            <Suspense fallback={<JobsSkeleton />}>
              {transformedJobs.length > 0 ? (
                <div className="space-y-4">
                  {transformedJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      viewMode="list"
                      className="rounded-2xl border-blue-100 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                      showSave
                      showEligibility
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center shadow-sm">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl shadow-sm">
                    {effectiveCountryFlag}
                  </div>
                  <h3 className="mt-5 text-xl font-black tracking-tight text-gray-900">
                    {isWorldwideFilter ? 'No worldwide jobs found' : `No jobs found in ${effectiveCountryName}`}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
                    We couldn't find active opportunities matching your current filters. Try resetting your search criteria.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link href="/jobs">
                      <Button className="rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm">
                        Reset Filters
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </Suspense>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-col gap-4 border-t border-blue-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-gray-500">
                  Page <span className="font-black text-gray-900">{currentPage}</span> of <span className="font-black text-gray-900">{totalPages}</span>
                </p>
                <div className="flex items-center gap-2">
                  <Link
                    href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
                    className={['rounded-xl border px-4 py-2.5 text-xs font-black shadow-sm', currentPage <= 1 ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400' : 'border-blue-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-600'].join(' ')}
                  >
                    Previous
                  </Link>
                  <Link
                    href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
                    className={['rounded-xl border px-4 py-2.5 text-xs font-black shadow-sm', currentPage >= totalPages ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400' : 'border-blue-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-600'].join(' ')}
                  >
                    Next
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default async function AllJobsPage({ searchParams }: AllJobsPageProps) {
  return <AllJobsContent searchParams={searchParams} />;
}
