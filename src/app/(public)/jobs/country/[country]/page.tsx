// src/app/(public)/jobs/country/[country]/page.tsx

import { createClient } from '@/lib/supabase/server';

import {
  getCountryBySlug,
  getCountryName,
  getCountryFlag,
  getCountrySlug,
} from '@/lib/utils/country';

import { JobCard } from '@/components/jobs/job-card';
import { JobFilters } from '@/components/jobs/job-filters';
import { CountrySelector } from '@/components/country/country-selector';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// CHANGED: import SITE_URL from single source of truth
import { SITE_URL } from '@/lib/constants/site';

import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Database,
  Filter,
  Globe2,
  Info,
  MapPin,
  Search,
  ServerCrash,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

// ============================================================
// TYPES
// ============================================================

interface CountryJobsPageProps {
  params: Promise<{
    country: string;
  }>;

  searchParams: Promise<{
    page?: string;
    category?: string;
    sort?: string;
    remote?: string;
    type?: string;
    q?: string;
  }>;
}

type SalaryType =
  | 'hourly'
  | 'yearly'
  | 'monthly'
  | 'per-project'
  | 'per-task';

interface CompanyInfo {
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
}

interface JobRow {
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

  companies: CompanyInfo | CompanyInfo[] | null;
}

// ============================================================
// CONSTANTS
// ============================================================

const ITEMS_PER_PAGE = 12;

// CHANGED: debug mode is now opt-in via env var and off by default in production
const DEBUG_DATABASE = process.env.NODE_ENV !== 'production';

const SALARY_TYPE_SUFFIX: Record<SalaryType, string> = {
  hourly: '/hr',
  yearly: '/yr',
  monthly: '/mo',
  'per-project': '/project',
  'per-task': '/task',
};

// ============================================================
// DEBUG HELPERS
// ============================================================

function debugLog(label: string, data?: unknown) {
  if (!DEBUG_DATABASE) return;
  console.log(`\n[AiSeeker Country Jobs DEBUG] ${label}`);
  if (data !== undefined) console.log(data);
}

function debugError(label: string, error: unknown) {
  if (!DEBUG_DATABASE) return;
  console.error(`\n[AiSeeker Country Jobs ERROR] ${label}`);
  console.error(error);
}

function describeSupabaseError(error: unknown): string {
  if (!error) return 'Unknown Supabase error';
  if (typeof error === 'object' && error !== null) {
    const e = error as Record<string, unknown>;
    const parts = [
      typeof e.message === 'string' ? e.message : null,
      typeof e.code === 'string' ? `code=${e.code}` : null,
      typeof e.details === 'string' ? `details=${e.details}` : null,
      typeof e.hint === 'string' ? `hint=${e.hint}` : null,
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(' | ');
  }
  return String(error);
}

// ============================================================
// HELPERS
// ============================================================

function normalizeSalaryType(value: string | null | undefined): SalaryType | undefined {
  if (
    value === 'hourly' ||
    value === 'yearly' ||
    value === 'monthly' ||
    value === 'per-project' ||
    value === 'per-task'
  ) {
    return value;
  }
  return undefined;
}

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

function getCompany(
  companies: CompanyInfo | CompanyInfo[] | null | undefined,
): CompanyInfo | null {
  if (!companies) return null;
  if (Array.isArray(companies)) return companies[0] ?? null;
  return companies;
}

function formatJobSalary(
  currency: string,
  min: number | null,
  max: number | null,
  salaryType: string | null,
): string {
  const suffix = getSalarySuffix(salaryType);
  if (min != null && max != null) {
    return `${currency}${min.toLocaleString()} - ${currency}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
  }
  if (min != null) {
    return `${currency}${min.toLocaleString()}+${suffix ? ` ${suffix}` : ''}`;
  }
  if (max != null) {
    return `Up to ${currency}${max.toLocaleString()}${suffix ? ` ${suffix}` : ''}`;
  }
  return 'Competitive';
}

// ============================================================
// METADATA
// ============================================================
//
// CHANGED:
//   - Uses SITE_URL instead of hardcoded aiseeker.com
//   - Added alternates.canonical
//   - Removed "| AI Seeker" suffix (root layout template appends it)
//   - Handles the "not found" case with proper robots noindex

export async function generateMetadata({
  params,
}: CountryJobsPageProps): Promise<Metadata> {
  const { country } = await params;
  const countryObj = getCountryBySlug(country);

  if (!countryObj) {
    return {
      title: 'Country Not Found',
      description: 'The requested country could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const countryName = countryObj.name;
  const countryFlag = countryObj.flag;
  const canonical = `${SITE_URL}/jobs/country/${country}`;

  return {
    title: `${countryFlag} AI Jobs in ${countryName}`,
    description: `Discover AI training, data annotation, machine learning and remote AI jobs available in ${countryName}.`,
    alternates: { canonical },
    openGraph: {
      title: `${countryFlag} AI Jobs in ${countryName}`,
      description: `Discover AI jobs and remote opportunities available in ${countryName}.`,
      url: canonical,
      type: 'website',
    },
  };
}

export const revalidate = 120;

// ============================================================
// COMPONENTS
// ============================================================

function StatCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Briefcase;
  label: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">{label}</p>
          <p className="mt-1 text-2xl font-black tracking-tight text-gray-900">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          <p className="mt-1 text-[11px] font-medium text-gray-500">{description}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  countryFlag,
  countryName,
  countrySlug,
  category,
}: {
  countryFlag: string;
  countryName: string;
  countrySlug: string;
  category?: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl shadow-sm">
        {countryFlag}
      </div>
      <h2 className="mt-5 text-xl font-black tracking-tight text-gray-900">
        No jobs found in {countryName}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-gray-600">
        {category
          ? `We couldn't find any jobs matching "${category}" in ${countryName}. Try changing your filters or explore worldwide opportunities.`
          : `There are currently no matching AI opportunities in ${countryName}. Try changing your filters or explore worldwide opportunities.`}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/jobs/worldwide">
          <Button variant="outline" className="rounded-xl font-bold border-blue-200 text-blue-600 hover:bg-blue-50">
            <Globe2 className="mr-2 h-4 w-4" /> Worldwide Jobs
          </Button>
        </Link>
        <Link href={`/jobs/country/${countrySlug}`}>
          <Button className="rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm">
            Clear Filters
          </Button>
        </Link>
      </div>
    </div>
  );
}

function DatabaseErrorState({
  countryName,
  countryCode,
  errorMessage,
}: {
  countryName: string;
  countryCode: string;
  errorMessage: string;
}) {
  return (
    <div className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ServerCrash className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <Badge variant="destructive" className="rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-700 border-red-200">
              Database Error
            </Badge>
            <h2 className="mt-3 text-xl font-black text-gray-900">We couldn't load the jobs</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              The page reached the jobs database, but something prevented the country job query from completing.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50/30 p-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-black text-gray-900">Request diagnostics</span>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-gray-500">Country</span>
              <span className="font-bold text-gray-900">{countryName}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-gray-500">Country code</span>
              <span className="font-mono font-bold text-gray-900">{countryCode}</span>
            </div>
          </div>
        </div>
        {DEBUG_DATABASE && (
          <details className="rounded-2xl border border-blue-100 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-xs font-black text-gray-700">Technical error</summary>
            <pre className="overflow-x-auto border-t border-blue-100 p-4 text-[11px] leading-relaxed text-gray-600">
              {errorMessage}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PAGE CONTENT
// ============================================================

async function CountryJobsContent({ params, searchParams }: CountryJobsPageProps) {
  const { country } = await params;
  const { page = '1', category, sort = 'featured', remote, type, q } = await searchParams;

  const countryObj = getCountryBySlug(country);
  if (!countryObj) notFound();

  const countryCode = countryObj.code;
  const countryName = getCountryName(countryCode) || countryObj.name;
  const countryFlag = getCountryFlag(countryCode) || countryObj.flag;
  const countrySlug = getCountrySlug(countryCode);

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const from = (currentPage - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  let supabase;
  try {
    supabase = await createClient();
  } catch (error) {
    return (
      <div className="min-h-screen bg-white">
        <main className="mx-auto max-w-3xl px-4 py-16 lg:px-8">
          <DatabaseErrorState countryName={countryName} countryCode={countryCode} errorMessage={describeSupabaseError(error)} />
        </main>
      </div>
    );
  }

  // CHANGED: diagnostics only run in dev now (no wasted production requests)
  if (DEBUG_DATABASE) {
    debugLog('Starting country jobs fetch', { country, countryCode, currentPage });
  }

  let query = supabase
    .from('jobs')
    .select(
      `
        id, title, slug, employment_type, salary_min, salary_max, salary_currency, salary_type,
        is_remote, location, is_featured, is_urgent, posted_at, is_worldwide, countries, is_active, status
      `,
      { count: 'exact' },
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .is('deleted_at', null);

  query = query.or(`is_worldwide.eq.true,countries.cs.{${countryCode}}`);

  let categoryJobIds: string[] | null = null;
  if (category) {
    const { data: categoryData } = await supabase.from('categories').select('id, slug').eq('slug', category).maybeSingle();
    if (!categoryData) {
      return (
        <div className="min-h-screen bg-white">
          <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
            <EmptyState countryFlag={countryFlag} countryName={countryName} countrySlug={countrySlug} category={category} />
          </main>
        </div>
      );
    }

    const { data: jobCategories } = await supabase.from('job_categories').select('job_id').eq('category_id', categoryData.id);
    categoryJobIds = jobCategories?.map((item) => item.job_id) || [];
    if (categoryJobIds.length === 0) {
      return (
        <div className="min-h-screen bg-white">
          <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
            <EmptyState countryFlag={countryFlag} countryName={countryName} countrySlug={countrySlug} category={category} />
          </main>
        </div>
      );
    }
    query = query.in('id', categoryJobIds);
  }

  if (remote === 'true') query = query.eq('is_remote', true);
  if (type) query = query.eq('employment_type', type);
  if (q?.trim()) {
    const safeQuery = q.trim().replace(/[%_]/g, '').slice(0, 100);
    if (safeQuery) query = query.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
  }

  if (sort === 'latest') {
    query = query.order('posted_at', { ascending: false });
  } else if (sort === 'salary') {
    query = query.order('salary_max', { ascending: false, nullsFirst: false });
  } else {
    query = query.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
  }

  query = query.range(from, to);
  const { data: baseJobs, count, error: baseError } = await query;

  if (baseError) {
    debugError('Country jobs query failed', baseError);
    return (
      <div className="min-h-screen bg-white">
        <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <DatabaseErrorState countryName={countryName} countryCode={countryCode} errorMessage={describeSupabaseError(baseError)} />
        </main>
      </div>
    );
  }

  const baseJobIds = (baseJobs || []).map((job) => job.id);
  let companyMap = new Map<string, CompanyInfo>();

  if (baseJobIds.length > 0) {
    const { data: jobsWithCompanies } = await supabase
      .from('jobs')
      .select(`id, companies ( name, slug, logo_url, is_verified )`)
      .in('id', baseJobIds);

    jobsWithCompanies?.forEach((job) => {
      const company = getCompany(job.companies as CompanyInfo | CompanyInfo[] | null);
      if (company && typeof job.id === 'string') companyMap.set(job.id, company);
    });
  }

  const jobs: JobRow[] = (baseJobs || []).map((job) => ({
    ...job,
    companies: companyMap.get(job.id) || null,
  }));

  const totalJobs = count || 0;
  const totalPages = Math.ceil(totalJobs / ITEMS_PER_PAGE);

  const countryEligibleOnPage = jobs.filter(
    (job) => !job.is_worldwide && Array.isArray(job.countries) && job.countries.includes(countryCode),
  ).length;
  const worldwideOnPage = jobs.filter((job) => job.is_worldwide).length;
  const remoteOnPage = jobs.filter((job) => job.is_remote).length;
  const urgentOnPage = jobs.filter((job) => job.is_urgent).length;
  const companiesOnPage = new Set(jobs.map((job) => getCompany(job.companies)?.slug).filter(Boolean)).size;

  const transformedJobs = jobs.map((job) => {
    const salaryType = normalizeSalaryType(job.salary_type);
    const company = getCompany(job.companies);
    const salaryCurrency = job.salary_currency || '$';

    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      company: company?.name || 'Partner Company',
      companyLogo: company?.logo_url || undefined,
      companyVerified: company?.is_verified || false,
      location: job.location || 'Remote',
      salary: formatJobSalary(salaryCurrency, job.salary_min, job.salary_max, job.salary_type),
      salaryMin: job.salary_min ?? undefined,
      salaryMax: job.salary_max ?? undefined,
      salaryCurrency,
      salaryType,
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

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (sort && sort !== 'featured') params.set('sort', sort);
    if (remote) params.set('remote', remote);
    if (type) params.set('type', type);
    if (q) params.set('q', q);

    Object.entries(overrides).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, value);
      else params.delete(key);
    });

    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-b from-blue-50/40 via-white to-white">
        <div className="relative mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-12">
          {/* Breadcrumb navigation */}
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs font-bold text-gray-500">
            <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-600">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <Link href="/jobs" className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-600">
              Jobs
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <span className="text-gray-900 font-semibold">{countryName}</span>
          </nav>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-4xl shadow-sm sm:h-20 sm:w-20 sm:text-5xl">
                {countryFlag}
              </div>
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-blue-700">
                    <MapPin className="mr-1 h-3 w-3" /> Location-aware
                  </Badge>
                  <Badge className="rounded-full bg-blue-600 text-[10px] font-black text-white shadow-sm">
                    AI Opportunities
                  </Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                  AI Jobs in <span className="text-blue-600">{countryName}</span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
                  Discover AI training, data annotation, evaluation, machine learning and remote opportunities available to people in{' '}
                  <span className="font-bold text-gray-900">{countryName}</span>.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                Browse another country
              </div>
              <CountrySelector variant="default" />
            </div>
          </div>

          <div className="mt-8 grid gap-2 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-xs font-bold shadow-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
              <span>{countryName}-eligible jobs</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-xs font-bold shadow-sm">
              <Globe2 className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Worldwide opportunities included</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-xs font-bold shadow-sm">
              <Zap className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Fresh AI opportunities</span>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-blue-100 bg-blue-50/25">
        <div className="mx-auto max-w-7xl px-4 py-5 lg:px-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard icon={Briefcase} label="Available jobs" value={totalJobs} description={`Opportunities for ${countryName}`} />
            <StatCard icon={Building2} label="Companies" value={companiesOnPage} description="Companies on this page" />
            <StatCard icon={Globe2} label="Worldwide" value={worldwideOnPage} description="Global opportunities" />
            <StatCard icon={Zap} label="Urgent" value={urgentOnPage} description="Hiring urgently" />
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

              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl shadow-sm">
                    {countryFlag}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-gray-900">{countryName}</h3>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Current snapshot</p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Country eligible</span>
                    <span className="font-black text-gray-900">{countryEligibleOnPage}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Worldwide</span>
                    <span className="font-black text-blue-600">{worldwideOnPage}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Remote</span>
                    <span className="font-black text-gray-900">{remoteOnPage}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-5 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row">
                <form action={`/jobs/country/${countrySlug}`} className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    name="q"
                    defaultValue={q || ''}
                    placeholder={`Search jobs in ${countryName}...`}
                    className="h-11 w-full rounded-xl border border-blue-200 bg-white pl-10 pr-24 text-sm font-medium text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
                  />
                  {category && <input type="hidden" name="category" value={category} />}
                  {sort && <input type="hidden" name="sort" value={sort} />}
                  {remote && <input type="hidden" name="remote" value={remote} />}
                  {type && <input type="hidden" name="type" value={type} />}
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1.5 h-8 rounded-lg bg-blue-600 px-3 text-xs font-black text-white shadow-sm hover:bg-blue-700 transition"
                  >
                    Search
                  </button>
                </form>

                <Link href="/jobs/worldwide" className="hidden sm:flex">
                  <Button variant="outline" className="h-11 rounded-xl font-bold border-blue-200 text-blue-600 hover:bg-blue-50">
                    <Globe2 className="mr-2 h-4 w-4" /> Worldwide
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black tracking-tight text-gray-900">
                    {q ? `Results for "${q}"` : 'Latest opportunities'}
                  </h2>
                  <Badge variant="secondary" className="rounded-full border border-blue-200 bg-blue-50 text-[10px] font-black text-blue-700">
                    {totalJobs}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  AI opportunities available to applicants in {countryName}
                </p>
              </div>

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
                      className={cn(
                        'whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-black transition',
                        active ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600',
                      )}
                    >
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>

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
              <EmptyState countryFlag={countryFlag} countryName={countryName} countrySlug={countrySlug} category={category} />
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-col gap-4 border-t border-blue-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-gray-500">
                  Showing{' '}
                  <span className="font-black text-gray-900">
                    {Math.min(from + 1, totalJobs)}–{Math.min(to + 1, totalJobs)}
                  </span>{' '}
                  of <span className="font-black text-gray-900">{totalJobs.toLocaleString()}</span>
                </p>

                <div className="flex items-center gap-2">
                  <Link
                    href={buildUrl({ page: String(Math.max(1, currentPage - 1)) })}
                    className={cn(
                      'rounded-xl border px-4 py-2.5 text-xs font-black shadow-sm',
                      currentPage <= 1 ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400' : 'border-blue-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-600',
                    )}
                  >
                    Previous
                  </Link>
                  <Link
                    href={buildUrl({ page: String(Math.min(totalPages, currentPage + 1)) })}
                    className={cn(
                      'rounded-xl border px-4 py-2.5 text-xs font-black shadow-sm',
                      currentPage >= totalPages ? 'pointer-events-none opacity-40 border-blue-100 text-gray-400' : 'border-blue-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-600',
                    )}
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

export default async function CountryJobsPage({ params, searchParams }: CountryJobsPageProps) {
  return <CountryJobsContent params={params} searchParams={searchParams} />;
}
