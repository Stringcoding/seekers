// src/app/(public)/jobs/[slug]/page.tsx
//
// SERVER COMPONENT.

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';

import JobDetail from './job-detail';

// ============================================================
// TYPES
// ============================================================

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  website_url: string | null;
  is_verified: boolean;
  headquarters: string | null;
  company_size: string | null;
  founded_year: number | null;
  countries_accepted: string[];
  referral_program: string | null;
}

export interface Job {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;
  location: string | null;
  is_remote: boolean;
  is_worldwide: boolean;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  experience_level: string | null;
  is_featured: boolean;
  is_urgent: boolean;
  posted_at: string;
  views: number;
  application_count: number;
  countries: string[];
  required_skills: string[];
  referral_url: string | null;
  application_url: string | null;
  expires_at: string | null;
  application_deadline: string | null;
  estimated_application_time: number | null;
  project_type: string | null;
  duration: string | null;
  payment_type: string | null;
  reference_id: string | null;
  posted_by: string | null;
  category_array: string[];
  status: string | null;
  company: Company | null;
  categories: string[];
}

export interface RelatedJob {
  id: string;
  title: string;
  slug: string;
  company: string;
  description: string | null;
  salary: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  is_remote: boolean;
  is_worldwide: boolean;
  employment_type: string;
  is_featured: boolean;
  posted_at: string;
  application_count: number;
  categories: string[];
  countries: string[];
}

// ============================================================
// TYPE GUARDS FOR RAW SUPABASE ROWS
// ============================================================

interface RawCompanyRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  website_url: string | null;
  is_verified: boolean | null;
  headquarters: string | null;
  company_size: string | null;
  founded_year: number | null;
  countries_accepted: string[] | null;
  referral_program: string | null;
}

interface RawJobRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  requirements: string | null;
  responsibilities: string | null;
  benefits: string | null;
  location: string | null;
  is_remote: boolean | null;
  is_worldwide: boolean | null;
  employment_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  experience_level: string | null;
  is_featured: boolean | null;
  is_urgent: boolean | null;
  posted_at: string;
  views_count: number | null;
  applications_count: number | null;
  countries: string[] | null;
  required_skills: string[] | null;
  referral_url: string | null;
  application_url: string | null;
  expires_at: string | null;
  application_deadline: string | null;
  estimated_application_time: number | null;
  project_type: string | null;
  duration: string | null;
  payment_type: string | null;
  reference_id: string | null;
  posted_by: string | null;
  category: string[] | null;
  status: string | null;
  company_id: string | null;
  companies: RawCompanyRow | RawCompanyRow[] | null;
}

// ============================================================
// NORMALIZERS
// ============================================================

function normalizeCompany(raw: RawCompanyRow | null): Company | null {
  if (!raw) return null;
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    logo_url: raw.logo_url,
    description: raw.description,
    website_url: raw.website_url,
    is_verified: raw.is_verified ?? false,
    headquarters: raw.headquarters,
    company_size: raw.company_size,
    founded_year: raw.founded_year,
    countries_accepted: raw.countries_accepted ?? [],
    referral_program: raw.referral_program,
  };
}

function getCompanyFromRaw(
  raw: RawCompanyRow | RawCompanyRow[] | null,
): RawCompanyRow | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

// ============================================================
// SERVER-SIDE DATA FETCH
// ============================================================

async function fetchJobBySlug(slug: string) {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data: jobData, error: jobError } = await supabase
    .from('jobs')
    .select(
      `
        id, title, slug, description, requirements, responsibilities, benefits,
        location, is_remote, is_worldwide, employment_type,
        salary_min, salary_max, salary_currency, salary_type, experience_level,
        is_featured, is_urgent, posted_at, views_count, applications_count,
        countries, required_skills, referral_url, application_url,
        expires_at, application_deadline, estimated_application_time,
        project_type, duration, payment_type, reference_id,
        posted_by, category, status, company_id,
        companies (
          id, name, slug, logo_url, description, website_url, is_verified,
          headquarters, company_size, founded_year, countries_accepted, referral_program
        )
      `,
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .or(`application_deadline.is.null,application_deadline.gt.${now}`) // FIX: Check both dates
    .maybeSingle();

  if (jobError) {
    console.error('[job-detail] Supabase error:', jobError);
    return null;
  }
  if (!jobData) {
    return null;
  }

  const raw = jobData as unknown as RawJobRow;

  // Categories
  const { data: categoryData } = await supabase
    .from('job_categories')
    .select('categories ( name )')
    .eq('job_id', raw.id)
    .eq('categories.is_active', true);

  const categories =
    (categoryData ?? [])
      .map((item) => {
        const rel = (item as { categories: { name: string } | { name: string }[] | null }).categories;
        if (!rel) return null;
        if (Array.isArray(rel)) return rel[0]?.name ?? null;
        return rel.name;
      })
      .filter((name): name is string => Boolean(name));

  const rawCompany = getCompanyFromRaw(raw.companies);
  const company = normalizeCompany(rawCompany);

  const job: Job = {
    id: raw.id,
    title: raw.title,
    slug: raw.slug,
    description: raw.description ?? '',
    requirements: raw.requirements ?? '',
    responsibilities: raw.responsibilities ?? '',
    benefits: raw.benefits ?? '',
    location: raw.location,
    is_remote: raw.is_remote ?? true,
    is_worldwide: raw.is_worldwide ?? false,
    employment_type: raw.employment_type ?? 'contract',
    salary_min: raw.salary_min,
    salary_max: raw.salary_max,
    salary_currency: raw.salary_currency ?? 'USD',
    salary_type: raw.salary_type,
    experience_level: raw.experience_level,
    is_featured: raw.is_featured ?? false,
    is_urgent: raw.is_urgent ?? false,
    posted_at: raw.posted_at,
    views: raw.views_count ?? 0,
    application_count: raw.applications_count ?? 0,
    countries: raw.countries ?? [],
    required_skills: raw.required_skills ?? [],
    referral_url: raw.referral_url,
    application_url: raw.application_url,
    expires_at: raw.expires_at,
    application_deadline: raw.application_deadline,
    estimated_application_time: raw.estimated_application_time,
    project_type: raw.project_type,
    duration: raw.duration,
    payment_type: raw.payment_type,
    reference_id: raw.reference_id,
    posted_by: raw.posted_by,
    category_array: raw.category ?? [],
    status: raw.status,
    company,
    categories,
  };

  // ----------------------------------------------------------
  // RELATED JOBS
  // ----------------------------------------------------------
  const { data: relatedData } = await supabase
    .from('jobs')
    .select(
      `
        id, title, slug, description, salary_min, salary_max,
        salary_currency, salary_type, is_remote, is_worldwide,
        employment_type, is_featured, posted_at, applications_count,
        countries, companies ( name )
      `,
    )
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .or(`application_deadline.is.null,application_deadline.gt.${now}`) // FIX: Check both dates
    .neq('id', raw.id)
    .order('posted_at', { ascending: false })
    .limit(8);

  const relatedJobs: RelatedJob[] = (relatedData ?? []).map((r) => {
    const row = r as unknown as {
      id: string;
      title: string;
      slug: string;
      description: string | null;
      salary_min: number | null;
      salary_max: number | null;
      salary_currency: string | null;
      salary_type: string | null;
      is_remote: boolean | null;
      is_worldwide: boolean | null;
      employment_type: string | null;
      is_featured: boolean | null;
      posted_at: string;
      applications_count: number | null;
      countries: string[] | null;
      companies: { name: string } | { name: string }[] | null;
    };

    const relCompany = Array.isArray(row.companies)
      ? row.companies[0]
      : row.companies;

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      company: relCompany?.name ?? 'Unknown',
      description: row.description,
      salary: '',
      salary_min: row.salary_min,
      salary_max: row.salary_max,
      salary_currency: row.salary_currency ?? 'USD',
      salary_type: row.salary_type,
      is_remote: row.is_remote ?? false,
      is_worldwide: row.is_worldwide ?? false,
      employment_type: row.employment_type ?? 'contract',
      is_featured: row.is_featured ?? false,
      posted_at: row.posted_at,
      application_count: row.applications_count ?? 0,
      categories: [],
      countries: row.countries ?? [],
    };
  });

  return { job, relatedJobs, currentCountry: null };
}

// ============================================================
// SCHEMA HELPERS
// ============================================================

function sanitizeTextForSchema(text: string): string {
  if (!text) return '';
  return text.replace(/<\/?(p|div)[^>]*>/gi, '').trim();
}

function buildSchemaDescription(job: Job): string {
  const parts: string[] = [];

  const desc = sanitizeTextForSchema(job.description);
  const resp = sanitizeTextForSchema(job.responsibilities);
  const req = sanitizeTextForSchema(job.requirements);
  const ben = sanitizeTextForSchema(job.benefits);

  if (desc) parts.push(`<h2>Description</h2><p>${desc}</p>`);
  if (resp) parts.push(`<h2>Responsibilities</h2><p>${resp}</p>`);
  if (req) parts.push(`<h2>Requirements</h2><p>${req}</p>`);
  if (ben) parts.push(`<h2>Benefits</h2><p>${ben}</p>`);

  return parts.length > 0 ? parts.join('') : `<p>${job.title}</p>`;
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data } = await supabase
    .from('jobs')
    .select(
      'title, description, company_id, employment_type, location, is_remote, is_worldwide, companies ( name )',
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .or(`application_deadline.is.null,application_deadline.gt.${now}`) // FIX: Check both dates
    .maybeSingle();

  if (!data) {
    return {
      title: 'Job not found',
      robots: { index: false, follow: false },
    };
  }

  const row = data as unknown as {
    title: string;
    description: string | null;
    employment_type: string | null;
    location: string | null;
    is_remote: boolean | null;
    is_worldwide: boolean | null;
    companies: { name: string } | { name: string }[] | null;
  };

  const relCompany = Array.isArray(row.companies) ? row.companies[0] : row.companies;
  const companyName = relCompany?.name ?? '';

  const contentTitle = row.title;
  const cleanDescription = (row.description ?? '').replace(/\s+/g, ' ').trim().slice(0, 155);
  const contentDescription = companyName
    ? `${companyName} is hiring for ${row.title}. ${cleanDescription}`.slice(0, 160)
    : cleanDescription || 'Explore this AI job opportunity on AI Seeker.';

  const resolved = await resolveMetadata({
    path: `/jobs/${slug}`,
    contentMetadata: {
      title: contentTitle,
      description: contentDescription,
    },
  });

  const canonical = resolved.canonical ?? `${SITE_URL}/jobs/${slug}`;

  return {
    title: resolved.title ?? contentTitle,
    description: resolved.description ?? contentDescription,
    alternates: { canonical },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? contentTitle,
      description: resolved.ogDescription ?? resolved.description ?? contentDescription,
      url: canonical,
      type: 'website',
      ...(resolved.ogImage ? { images: [{ url: resolved.ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolved.ogTitle ?? resolved.title ?? contentTitle,
      description: resolved.ogDescription ?? resolved.description ?? contentDescription,
      ...(resolved.ogImage ? { images: [resolved.ogImage] } : {}),
    },
  };
}

export const revalidate = 300;

// ============================================================
// PAGE
// ============================================================

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const result = await fetchJobBySlug(slug);

  if (!result) {
    notFound();
  }

  const { job, relatedJobs } = result;

  // 🟢 FIX: Generate a single timestamp on the server to pass to the client
  const renderTimestamp = new Date().toISOString();

  // ----------------------------------------------------------
  // JSON-LD PREPARATION
  // ----------------------------------------------------------

  // 1. Employment Type Mapping
  const employmentTypeMap: Record<string, string> = {
    'full-time': 'FULL_TIME',
    'part-time': 'PART_TIME',
    'contract': 'CONTRACTOR',
  };
  const schemaEmploymentType = job.employment_type
    ? employmentTypeMap[job.employment_type] || 'OTHER'
    : 'OTHER';

  // 2. Safe Date Handling (Checks both expires_at and application_deadline)
  const now = new Date();
  let validThrough: string | undefined = undefined;
  
  const expirationDate = job.expires_at || job.application_deadline;
  
  if (expirationDate) {
    const parsedDate = new Date(expirationDate);
    // Only include validThrough if the date is valid AND in the future
    if (!Number.isNaN(parsedDate.getTime()) && parsedDate > now) {
      validThrough = parsedDate.toISOString();
    }
  } else if (job.posted_at) {
    const fallbackDate = new Date(job.posted_at);
    if (!Number.isNaN(fallbackDate.getTime())) {
      fallbackDate.setDate(fallbackDate.getDate() + 30);
      if (fallbackDate > now) {
        validThrough = fallbackDate.toISOString();
      }
    }
  }

  // 3. Country Formatter
  const formatCountryForSchema = (code: string) => {
    try {
      return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
    } catch {
      return code;
    }
  };

  // 4. Safe Salary Unit Mapping
  const salaryUnitMap: Record<string, string> = {
    hourly: 'HOUR',
    daily: 'DAY',
    weekly: 'WEEK',
    monthly: 'MONTH',
    yearly: 'YEAR',
  };
  const unitText = job.salary_type ? salaryUnitMap[job.salary_type] : undefined;

  // 5. Construct JobPosting Schema
  const jobPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: buildSchemaDescription(job),
    datePosted: job.posted_at,
    ...(validThrough ? { validThrough } : {}),
    employmentType: schemaEmploymentType,

    hiringOrganization: job.company
      ? {
          '@type': 'Organization',
          name: job.company.name,
          ...(job.company.website_url ? { sameAs: job.company.website_url } : {}),
          ...(job.company.logo_url ? { logo: job.company.logo_url } : {}),
        }
      : { '@type': 'Organization', name: 'Confidential' },

    // Location Logic (Strictly based on DB data, no fake locations)
    ...(job.is_worldwide
      ? {
          jobLocationType: 'TELECOMMUTE',
          ...(job.countries.length > 0
            ? {
                applicantLocationRequirements: job.countries.map((code) => ({
                  '@type': 'Country',
                  name: formatCountryForSchema(code),
                })),
              }
            : {}),
        }
      : job.is_remote
        ? {
            jobLocationType: 'TELECOMMUTE',
            ...(job.countries.length > 0
              ? {
                  applicantLocationRequirements: job.countries.map((code) => ({
                    '@type': 'Country',
                    name: formatCountryForSchema(code),
                  })),
                }
              : {}),
          }
        : (job.location && job.countries[0]
            ? {
                jobLocation: {
                  '@type': 'Place',
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: job.location,
                    addressCountry: job.countries[0],
                  },
                },
              }
            : {})),

    // Salary Logic
    ...((job.salary_min || job.salary_max) && unitText
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: job.salary_currency ?? 'USD',
            value: {
              '@type': 'QuantitativeValue',
              ...(job.salary_min ? { minValue: job.salary_min } : {}),
              ...(job.salary_max ? { maxValue: job.salary_max } : {}),
              unitText,
            },
          },
        }
      : {}),
  };

  // ----------------------------------------------------------
  // JSON-LD: BreadcrumbList
  // ----------------------------------------------------------
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE_URL}/jobs` },
      { '@type': 'ListItem', position: 3, name: job.title, item: `${SITE_URL}/jobs/${job.slug}` },
    ],
  };

  // Safe JSON stringification to prevent unescaped newlines from breaking the HTML parser
  const safeStringify = (obj: any) => {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeStringify(jobPostingSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeStringify(breadcrumbSchema),
        }}
      />
      {/* 🟢 FIX: Pass the timestamp as a prop */}
      <JobDetail 
        job={job} 
        relatedJobs={relatedJobs} 
        renderTimestamp={renderTimestamp} 
      />
    </>
  );
}
