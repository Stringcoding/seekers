'use server';

import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';

// ============================================================
// TYPES
// ============================================================

type Severity = 'critical' | 'high' | 'medium' | 'low';
type Category = 'metadata' | 'technical' | 'content';

interface AuditFinding {
  category: Category;
  severity: Severity;
  issue: string;
  path: string | null;
  details: Record<string, unknown> | null;
}

export interface RunAuditResponse {
  success: boolean;
  runId?: string;
  findings?: number;
  error?: string;
}

// ============================================================
// HELPERS
// ============================================================

function shortText(value: string | null | undefined, len = 80): string {
  if (!value) return '';
  const clean = value.replace(/\s+/g, ' ').trim();
  return clean.length > len ? `${clean.slice(0, len)}...` : clean;
}

function isHttpUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^https?:\/\//i.test(value);
}

// ============================================================
// MAIN
// ============================================================

export async function runAudit(): Promise<RunAuditResponse> {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // Admin check (defense in depth — RLS also enforces)
  // ----------------------------------------------------------
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated.' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.is_admin === true;

  if (!isAdmin) {
    return { success: false, error: 'Admin access required.' };
  }

  const findings: AuditFinding[] = [];

  // ----------------------------------------------------------
  // LOAD ALL AUDIT DATA IN PARALLEL
  // ----------------------------------------------------------
  const [
    jobsRes,
    coursesRes,
    blogRes,
    overridesRes,
  ] = await Promise.all([
    supabase
      .from('jobs')
      .select(
        'id, title, slug, description, status, is_active, expires_at, deleted_at, company_id, salary_min, salary_currency, required_skills, companies ( name )',
      )
      .is('deleted_at', null),
    supabase
      .from('academy_courses')
      .select(
        'id, title, slug, short_description, description, status, cover_image_url, thumbnail_url, academy_modules ( id, academy_lessons ( id ) )',
      ),
    supabase
      .from('blog_posts')
      .select(
        'id, title, slug, excerpt, content, is_published, post_type, deleted_at, meta_description',
      )
      .is('deleted_at', null),
    supabase
      .from('seo_page_overrides')
      .select('*')
      .is('deleted_at', null),
  ]);

  const jobs = (jobsRes.data ?? []) as any[];
  const courses = (coursesRes.data ?? []) as any[];
  const blogPosts = (blogRes.data ?? []) as any[];
  const overrides = (overridesRes.data ?? []) as any[];

  // Build a set of all live page paths we know about
  const liveJobPaths = new Set(jobs.map((j) => `/jobs/${j.slug}`));
  const liveCoursePaths = new Set(
    courses.map((c) => `/academy/courses/${c.slug}`),
  );
  const liveBlogPaths = new Set(blogPosts.map((b) => `/blog/${b.slug}`));

  // ==========================================================
  // METADATA CHECKS
  // ==========================================================

  // ----------------------------------------------------------
  // 1. Published jobs missing description
  // ----------------------------------------------------------
  const jobsMissingDescription = jobs.filter(
    (j) =>
      j.status === 'published' &&
      j.is_active === true &&
      (!j.description || j.description.trim().length < 100),
  );

  if (jobsMissingDescription.length > 0) {
    findings.push({
      category: 'content',
      severity: 'high',
      issue: `${jobsMissingDescription.length} published job${
        jobsMissingDescription.length === 1 ? '' : 's'
      } with missing or very short descriptions`,
      path: null,
      details: {
        check: 'job_short_description',
        count: jobsMissingDescription.length,
        examples: jobsMissingDescription.slice(0, 10).map((j) => ({
          path: `/jobs/${j.slug}`,
          title: j.title,
          length: (j.description || '').length,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 2. Published jobs missing company association
  // ----------------------------------------------------------
  const jobsMissingCompany = jobs.filter(
    (j) =>
      j.status === 'published' &&
      j.is_active === true &&
      !j.company_id,
  );

  if (jobsMissingCompany.length > 0) {
    findings.push({
      category: 'content',
      severity: 'medium',
      issue: `${jobsMissingCompany.length} published job${
        jobsMissingCompany.length === 1 ? '' : 's'
      } without a company association`,
      path: null,
      details: {
        check: 'job_missing_company',
        count: jobsMissingCompany.length,
        examples: jobsMissingCompany.slice(0, 10).map((j) => ({
          path: `/jobs/${j.slug}`,
          title: j.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 3. Published jobs with salary_min but no currency
  // ----------------------------------------------------------
  const jobsMissingCurrency = jobs.filter(
    (j) =>
      j.status === 'published' &&
      j.is_active === true &&
      j.salary_min != null &&
      !j.salary_currency,
  );

  if (jobsMissingCurrency.length > 0) {
    findings.push({
      category: 'content',
      severity: 'low',
      issue: `${jobsMissingCurrency.length} job${
        jobsMissingCurrency.length === 1 ? '' : 's'
      } with salary but no currency specified`,
      path: null,
      details: {
        check: 'job_missing_salary_currency',
        count: jobsMissingCurrency.length,
        examples: jobsMissingCurrency.slice(0, 5).map((j) => ({
          path: `/jobs/${j.slug}`,
          title: j.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 4. Expired jobs still marked as active + published
  // ----------------------------------------------------------
  const now = new Date();
  const expiredButActive = jobs.filter(
    (j) =>
      j.status === 'published' &&
      j.is_active === true &&
      j.expires_at &&
      new Date(j.expires_at) < now,
  );

  if (expiredButActive.length > 0) {
    findings.push({
      category: 'technical',
      severity: 'high',
      issue: `${expiredButActive.length} expired job${
        expiredButActive.length === 1 ? '' : 's'
      } still marked as active and published`,
      path: null,
      details: {
        check: 'job_expired_active',
        count: expiredButActive.length,
        examples: expiredButActive.slice(0, 10).map((j) => ({
          path: `/jobs/${j.slug}`,
          title: j.title,
          expiredAt: j.expires_at,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 5. Duplicate job titles (same company, same title)
  // ----------------------------------------------------------
  const jobTitleMap = new Map<string, any[]>();
  jobs
    .filter((j) => j.status === 'published' && j.is_active === true)
    .forEach((j) => {
      const company = Array.isArray(j.companies)
        ? j.companies[0]?.name
        : j.companies?.name;
      const key = `${company || 'unknown'}::${j.title.toLowerCase().trim()}`;
      if (!jobTitleMap.has(key)) jobTitleMap.set(key, []);
      jobTitleMap.get(key)!.push(j);
    });

  const duplicateJobTitles = Array.from(jobTitleMap.entries()).filter(
    ([, group]) => group.length > 1,
  );

  if (duplicateJobTitles.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'medium',
      issue: `${duplicateJobTitles.length} duplicate job title${
        duplicateJobTitles.length === 1 ? '' : 's'
      } detected`,
      path: null,
      details: {
        check: 'job_duplicate_titles',
        count: duplicateJobTitles.length,
        examples: duplicateJobTitles.slice(0, 5).map(([key, group]) => ({
          key: key.split('::')[1],
          paths: group.map((j) => `/jobs/${j.slug}`),
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 6. Published courses missing description
  // ----------------------------------------------------------
  const coursesMissingDescription = courses.filter(
    (c) =>
      c.status === 'published' &&
      (!c.short_description || c.short_description.trim().length < 30) &&
      (!c.description || c.description.trim().length < 100),
  );

  if (coursesMissingDescription.length > 0) {
    findings.push({
      category: 'content',
      severity: 'high',
      issue: `${coursesMissingDescription.length} published course${
        coursesMissingDescription.length === 1 ? '' : 's'
      } missing description`,
      path: null,
      details: {
        check: 'course_missing_description',
        count: coursesMissingDescription.length,
        examples: coursesMissingDescription.map((c) => ({
          path: `/academy/courses/${c.slug}`,
          title: c.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 7. Published courses with zero lessons
  // ----------------------------------------------------------
  const coursesWithoutLessons = courses.filter((c) => {
    if (c.status !== 'published') return false;
    const totalLessons = (c.academy_modules ?? []).reduce(
      (total: number, m: any) =>
        total + (m.academy_lessons?.length || 0),
      0,
    );
    return totalLessons === 0;
  });

  if (coursesWithoutLessons.length > 0) {
    findings.push({
      category: 'content',
      severity: 'critical',
      issue: `${coursesWithoutLessons.length} published course${
        coursesWithoutLessons.length === 1 ? '' : 's'
      } with zero lessons`,
      path: null,
      details: {
        check: 'course_no_lessons',
        count: coursesWithoutLessons.length,
        examples: coursesWithoutLessons.map((c) => ({
          path: `/academy/courses/${c.slug}`,
          title: c.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 8. Published courses missing cover image
  // ----------------------------------------------------------
  const coursesWithoutImage = courses.filter(
    (c) =>
      c.status === 'published' &&
      !c.cover_image_url &&
      !c.thumbnail_url,
  );

  if (coursesWithoutImage.length > 0) {
    findings.push({
      category: 'content',
      severity: 'medium',
      issue: `${coursesWithoutImage.length} published course${
        coursesWithoutImage.length === 1 ? '' : 's'
      } missing cover image`,
      path: null,
      details: {
        check: 'course_no_image',
        count: coursesWithoutImage.length,
        examples: coursesWithoutImage.map((c) => ({
          path: `/academy/courses/${c.slug}`,
          title: c.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 9. Published blog posts missing meta_description
  // ----------------------------------------------------------
  const blogMissingMeta = blogPosts.filter(
    (b) =>
      b.is_published === true &&
      b.post_type === 'blog' &&
      !b.meta_description &&
      (!b.excerpt || b.excerpt.trim().length < 50),
  );

  if (blogMissingMeta.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'high',
      issue: `${blogMissingMeta.length} published blog post${
        blogMissingMeta.length === 1 ? '' : 's'
      } without meta description or excerpt`,
      path: null,
      details: {
        check: 'blog_missing_meta',
        count: blogMissingMeta.length,
        examples: blogMissingMeta.slice(0, 10).map((b) => ({
          path: `/blog/${b.slug}`,
          title: b.title,
        })),
      },
    });
  }

  // ==========================================================
  // OVERRIDE CHECKS
  // ==========================================================

  // ----------------------------------------------------------
  // 10. Override pointing at a non-existent page (orphan)
  // ----------------------------------------------------------
  const orphanOverrides = overrides.filter((o) => {
    const path = o.path as string;
    if (liveJobPaths.has(path)) return false;
    if (liveCoursePaths.has(path)) return false;
    if (liveBlogPaths.has(path)) return false;

    // Static routes — always considered live
    const staticRoutes = [
      '/',
      '/jobs',
      '/academy',
      '/academy/courses',
      '/blog',
      '/guides',
      '/companies',
      '/categories',
      '/about',
      '/contact',
    ];
    if (staticRoutes.includes(path)) return false;

    return true;
  });

  if (orphanOverrides.length > 0) {
    findings.push({
      category: 'technical',
      severity: 'medium',
      issue: `${orphanOverrides.length} override${
        orphanOverrides.length === 1 ? '' : 's'
      } pointing at paths that no longer exist`,
      path: null,
      details: {
        check: 'override_orphaned',
        count: orphanOverrides.length,
        examples: orphanOverrides.map((o) => ({
          path: o.path,
          title: o.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 11. Override with empty-string field
  // ----------------------------------------------------------
  const overridesWithEmptyFields = overrides.filter((o) => {
    const fields = ['title', 'description', 'canonical', 'og_title', 'og_description', 'og_image'];
    return fields.some((f) => {
      const v = o[f];
      return typeof v === 'string' && v.length === 0;
    });
  });

  if (overridesWithEmptyFields.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'low',
      issue: `${overridesWithEmptyFields.length} override${
        overridesWithEmptyFields.length === 1 ? '' : 's'
      } with empty-string fields (should be null instead)`,
      path: null,
      details: {
        check: 'override_empty_string',
        count: overridesWithEmptyFields.length,
        examples: overridesWithEmptyFields.slice(0, 10).map((o) => ({
          path: o.path,
          title: o.title,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 12. Override with invalid canonical
  // ----------------------------------------------------------
  const overridesWithInvalidCanonical = overrides.filter(
    (o) =>
      o.canonical &&
      typeof o.canonical === 'string' &&
      o.canonical.length > 0 &&
      !o.canonical.startsWith(SITE_URL),
  );

  if (overridesWithInvalidCanonical.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'high',
      issue: `${overridesWithInvalidCanonical.length} override${
        overridesWithInvalidCanonical.length === 1 ? '' : 's'
      } with canonical URL outside the site's domain`,
      path: null,
      details: {
        check: 'override_invalid_canonical',
        count: overridesWithInvalidCanonical.length,
        examples: overridesWithInvalidCanonical.map((o) => ({
          path: o.path,
          canonical: o.canonical,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 13. Override with noindex on a page also in the sitemap
  // ----------------------------------------------------------
  const noindexOverrides = overrides.filter(
    (o) => o.robots_index === false && o.path && typeof o.path === 'string',
  );

  if (noindexOverrides.length > 0) {
    // Since the sitemap is dynamic, we can only flag this as a potential issue
    // The user should verify if the page appears in the sitemap.
    findings.push({
      category: 'technical',
      severity: 'medium',
      issue: `${noindexOverrides.length} override${
        noindexOverrides.length === 1 ? '' : 's'
      } setting robots_index = false`,
      path: null,
      details: {
        check: 'override_noindex',
        count: noindexOverrides.length,
        note: 'Verify these paths are excluded from the sitemap.',
        examples: noindexOverrides.map((o) => ({
          path: o.path,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 14. Override with og_title but no og_image
  // ----------------------------------------------------------
  const overridesOgTitleNoImage = overrides.filter(
    (o) =>
      o.og_title &&
      typeof o.og_title === 'string' &&
      o.og_title.length > 0 &&
      (!o.og_image || typeof o.og_image !== 'string' || o.og_image.length === 0),
  );

  if (overridesOgTitleNoImage.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'low',
      issue: `${overridesOgTitleNoImage.length} override${
        overridesOgTitleNoImage.length === 1 ? '' : 's'
      } with custom og_title but no og_image`,
      path: null,
      details: {
        check: 'override_og_title_no_image',
        count: overridesOgTitleNoImage.length,
        examples: overridesOgTitleNoImage.map((o) => ({
          path: o.path,
        })),
      },
    });
  }

  // ----------------------------------------------------------
  // 15. Missing overrides for high-value static routes
  // ----------------------------------------------------------
  const highValueRoutes = [
    '/jobs',
    '/academy',
    '/academy/courses',
    '/blog',
    '/guides',
    '/companies',
    '/categories',
  ];

  const overridePaths = new Set(
    overrides.map((o) => o.path).filter(Boolean),
  );

  const routesMissingOverride = highValueRoutes.filter(
    (route) => !overridePaths.has(route),
  );

  if (routesMissingOverride.length > 0) {
    findings.push({
      category: 'metadata',
      severity: 'low',
      issue: `${routesMissingOverride.length} high-value route${
        routesMissingOverride.length === 1 ? '' : 's'
      } without a custom SEO override`,
      path: null,
      details: {
        check: 'high_value_route_no_override',
        count: routesMissingOverride.length,
        note: 'These routes fall back to global defaults. Consider adding overrides for better SEO control.',
        routes: routesMissingOverride,
      },
    });
  }

  // ==========================================================
  // WRITE FINDINGS
  // ==========================================================

  // Wipe findings from previous run that are unresolved AND stale
  // (Optional: we keep resolved findings for history, but clear old unresolved ones)
  // For v1, we leave historical results in place and just add new ones.

  if (findings.length === 0) {
    // Insert a single "all clear" marker? Or nothing.
    // Nothing is fine — the dashboard will just show "no findings".
    return { success: true, findings: 0 };
  }

  const rows = findings.map((f) => ({
    category: f.category,
    severity: f.severity,
    issue: f.issue,
    path: f.path,
    details: f.details,
    resolved: false,
    run_at: new Date().toISOString(),
  }));

  const { error: insertError } = await supabase
    .from('seo_audit_results')
    .insert(rows);

  if (insertError) {
    console.error('[seo-audit] insert failed:', insertError.message);
    return {
      success: false,
      error: insertError.message,
    };
  }

  return {
    success: true,
    findings: findings.length,
  };
}
