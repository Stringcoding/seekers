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
// RAW SUPABASE TYPES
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
// EXPIRATION HELPERS
// ============================================================

/**
 * expires_at takes priority.
 * application_deadline is used only when expires_at is NULL.
 *
 * Invalid dates are treated as absent rather than generating
 * invalid structured data.
 */
function getEffectiveExpirationDate(
  expiresAt: string | null,
  applicationDeadline: string | null,
): string | null {
  const value = expiresAt ?? applicationDeadline;

  if (!value) return null;

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

/**
 * Checks whether a job has passed its effective expiration date.
 */
function isJobExpired(
  expiresAt: string | null,
  applicationDeadline: string | null,
  now: Date,
): boolean {
  const expiration = getEffectiveExpirationDate(
    expiresAt,
    applicationDeadline,
  );

  if (!expiration) return false;

  return new Date(expiration).getTime() <= now.getTime();
}

// ============================================================
// SCHEMA / COUNTRY HELPERS
// ============================================================

function formatCountryForSchema(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], {
      type: 'region',
    }).of(code) || code;
  } catch {
    return code;
  }
}

function sanitizeTextForSchema(text: string): string {
  if (!text) return '';

  return text
    .replace(/<\/?(p|div)[^>]*>/gi, '')
    .trim();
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

  return parts.length > 0
    ? parts.join('')
    : `<p>${job.title}</p>`;
}

// ============================================================
// SERVER-SIDE DATA FETCH
// ============================================================

async function fetchJobBySlug(slug: string) {
  const supabase = await createClient();
  const now = new Date();
  const nowISO = now.toISOString();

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
    .or(`expires_at.is.null,expires_at.gt.${nowISO}`)
    .maybeSingle();

  if (jobError) {
    console.error('[job-detail] Supabase error:', jobError);
    return null;
  }

  if (!jobData) {
    return null;
  }

  const raw = jobData as unknown as RawJobRow;

  // ----------------------------------------------------------
  // APPLICATION DEADLINE FALLBACK
  // ----------------------------------------------------------

  if (
    isJobExpired(
      raw.expires_at,
      raw.application_deadline,
      now,
    )
  ) {
    return null;
  }

  // ----------------------------------------------------------
  // CATEGORIES
  // ----------------------------------------------------------

  const { data: categoryData } = await supabase
    .from('job_categories')
    .select('categories ( name )')
    .eq('job_id', raw.id)
    .eq('categories.is_active', true);

  const categories =
    (categoryData ?? [])
      .map((item) => {
        const rel = (
          item as {
            categories:
              | { name: string }
              | { name: string }[]
              | null;
          }
        ).categories;

        if (!rel) return null;

        if (Array.isArray(rel)) {
          return rel[0]?.name ?? null;
        }

        return rel.name;
      })
      .filter((name): name is string => Boolean(name));

  // ----------------------------------------------------------
  // COMPANY
  // ----------------------------------------------------------

  const rawCompany = getCompanyFromRaw(raw.companies);
  const company = normalizeCompany(rawCompany);

  // ----------------------------------------------------------
  // NORMALIZE JOB
  // ----------------------------------------------------------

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
        countries, expires_at, application_deadline,
        companies ( name )
      `,
    )
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${nowISO}`)
    .neq('id', raw.id)
    .order('posted_at', { ascending: false })
    .limit(8);

  const relatedJobs: RelatedJob[] = (relatedData ?? [])
    .filter((r) => {
      const row = r as unknown as {
        expires_at: string | null;
        application_deadline: string | null;
      };

      return !isJobExpired(
        row.expires_at,
        row.application_deadline,
        now,
      );
    })
    .map((r) => {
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

  return {
    job,
    relatedJobs,
    currentCountry: null,
  };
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
  const now = new Date();
  const nowISO = now.toISOString();

  const { data, error } = await supabase
    .from('jobs')
    .select(
      `
        title, description, company_id,
        employment_type, location, is_remote, is_worldwide,
        expires_at, application_deadline,
        companies ( name )
      `,
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .eq('is_active', true)
    .is('deleted_at', null)
    .or(`expires_at.is.null,expires_at.gt.${nowISO}`)
    .maybeSingle();

  if (error || !data) {
    return {
      title: 'Job not found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const row = data as unknown as {
    title: string;
    description: string | null;
    employment_type: string | null;
    location: string | null;
    is_remote: boolean | null;
    is_worldwide: boolean | null;
    expires_at: string | null;
    application_deadline: string | null;
    companies: { name: string } | { name: string }[] | null;
  };

  // Prevent expired jobs from receiving indexable metadata.
  if (
    isJobExpired(
      row.expires_at,
      row.application_deadline,
      now,
    )
  ) {
    return {
      title: 'Job no longer available',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const relCompany = Array.isArray(row.companies)
    ? row.companies[0]
    : row.companies;

  const companyName = relCompany?.name ?? '';

  const contentTitle = row.title;

  const cleanDescription = (row.description ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 155);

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

  const canonical =
    resolved.canonical ?? `${SITE_URL}/jobs/${slug}`;

  return {
    title: resolved.title ?? contentTitle,
    description: resolved.description ?? contentDescription,
    alternates: {
      canonical,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? contentTitle,
      description:
        resolved.ogDescription ??
        resolved.description ??
        contentDescription,
      url: canonical,
      type: 'website',
      ...(resolved.ogImage
        ? { images: [{ url: resolved.ogImage }] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolved.ogTitle ?? resolved.title ?? contentTitle,
      description:
        resolved.ogDescription ??
        resolved.description ??
        contentDescription,
      ...(resolved.ogImage
        ? { images: [resolved.ogImage] }
        : {}),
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

  // ----------------------------------------------------------
  // 1. EMPLOYMENT TYPE
  // ----------------------------------------------------------

  const employmentTypeMap: Record<string, string> = {
    'full-time': 'FULL_TIME',
    'part-time': 'PART_TIME',
    contract: 'CONTRACTOR',
  };

  const schemaEmploymentType = job.employment_type
    ? employmentTypeMap[job.employment_type] || 'OTHER'
    : 'OTHER';

  // ----------------------------------------------------------
  // 2. VALID THROUGH
  // ----------------------------------------------------------

  const validThrough = getEffectiveExpirationDate(
    job.expires_at,
    job.application_deadline,
  );

  // ----------------------------------------------------------
  // 3. SALARY UNIT
  // ----------------------------------------------------------

  const salaryUnitMap: Record<string, string> = {
    hourly: 'HOUR',
    daily: 'DAY',
    weekly: 'WEEK',
    monthly: 'MONTH',
    yearly: 'YEAR',
  };

  const unitText = job.salary_type
    ? salaryUnitMap[job.salary_type]
    : undefined;

  // ----------------------------------------------------------
  // 4. JOB LOCATION
  // ----------------------------------------------------------

  let locationSchema: Record<string, unknown> = {};

  if (job.is_worldwide && job.is_remote) {
    // Worldwide remote jobs have no fabricated physical location.
    locationSchema = {
      jobLocationType: 'TELECOMMUTE',
    };
  } else if (job.is_remote) {
    locationSchema = {
      jobLocationType: 'TELECOMMUTE',
      ...(job.countries.length > 0
        ? {
            applicantLocationRequirements: job.countries.map(
              (code) => ({
                '@type': 'Country',
                name: formatCountryForSchema(code),
              }),
            ),
          }
        : {}),
    };
  } else if (job.location && job.countries[0]) {
    locationSchema = {
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: job.location,
          addressCountry: job.countries[0],
        },
      },
    };
  }

  // ----------------------------------------------------------
  // 5. SALARY
  // ----------------------------------------------------------

  const salarySchema =
    (job.salary_min != null || job.salary_max != null) &&
    unitText
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: job.salary_currency ?? 'USD',
            value: {
              '@type': 'QuantitativeValue',
              ...(job.salary_min != null
                ? { minValue: job.salary_min }
                : {}),
              ...(job.salary_max != null
                ? { maxValue: job.salary_max }
                : {}),
              unitText,
            },
          },
        }
      : {};

  // ----------------------------------------------------------
  // 6. JOB POSTING SCHEMA
  // ----------------------------------------------------------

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
          ...(job.company.website_url
            ? { sameAs: job.company.website_url }
            : {}),
          ...(job.company.logo_url
            ? { logo: job.company.logo_url }
            : {}),
        }
      : {
          '@type': 'Organization',
          name: 'Confidential',
        },

    ...locationSchema,

    ...salarySchema,
  };

  // ----------------------------------------------------------
  // 7. BREADCRUMB SCHEMA
  // ----------------------------------------------------------

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',

    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Jobs',
        item: `${SITE_URL}/jobs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: job.title,
        item: `${SITE_URL}/jobs/${job.slug}`,
      },
    ],
  };

  // ----------------------------------------------------------
  // 8. SAFE JSON STRINGIFICATION
  // ----------------------------------------------------------

  const safeStringify = (obj: unknown): string => {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  };

  // ----------------------------------------------------------
  // 9. RENDER
  // ----------------------------------------------------------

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

      <JobDetail
        job={job}
        relatedJobs={relatedJobs}
      />
    </>
  );
}
