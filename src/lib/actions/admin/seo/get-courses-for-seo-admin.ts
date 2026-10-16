'use server';

import { createClient } from '@/lib/supabase/server';

export interface CourseSeoRow {
  id: string;
  title: string;
  slug: string;
  status: string | null;
  difficulty: string | null;
  category: string | null;
  is_free: boolean;
  is_featured: boolean;
  price: number | null;
  currency: string | null;
  created_at: string;
  updated_at: string | null;
  lessons_count: number;
  enrolled_count: number;

  // SEO status
  has_override: boolean;
  override_id: string | null;
  override_title: string | null;
  override_updated_at: string | null;
}

export interface GetCoursesForSeoAdminOptions {
  status?: 'all' | 'published' | 'draft' | 'archived';
  hasOverride?: 'all' | 'yes' | 'no';
  search?: string;
  limit?: number;
}

export async function getCoursesForSeoAdmin(
  options: GetCoursesForSeoAdminOptions = {},
): Promise<CourseSeoRow[]> {
  const supabase = await createClient();

  const {
    status = 'published',
    hasOverride = 'all',
    search,
    limit = 500,
  } = options;

  // ----------------------------------------------------------
  // Load courses
  // ----------------------------------------------------------
  let query = supabase
    .from('academy_courses')
    .select(
      `
        id,
        title,
        slug,
        status,
        difficulty,
        category,
        is_free,
        is_featured,
        price,
        currency,
        created_at,
        updated_at,
        academy_modules (
          id,
          academy_lessons ( id )
        ),
        academy_course_enrollments ( id )
      `,
    )
    .order('created_at', { ascending: false })
    .limit(limit);

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (search?.trim()) {
    const safe = search.trim().replace(/[%_]/g, '').slice(0, 100);
    query = query.or(`title.ilike.%${safe}%,slug.ilike.%${safe}%`);
  }

  const { data: courses, error: coursesError } = await query;

  if (coursesError) {
    console.error(
      '[seo-academy] getCoursesForSeoAdmin failed:',
      coursesError.message,
    );
    return [];
  }

  if (!courses || courses.length === 0) return [];

  // ----------------------------------------------------------
  // Load overrides for course paths
  // ----------------------------------------------------------
  const coursePaths = courses.map((c) => `/academy/courses/${c.slug}`);

  const { data: overrides, error: overridesError } = await supabase
    .from('seo_page_overrides')
    .select('id, path, title, updated_at')
    .in('path', coursePaths)
    .is('deleted_at', null);

  if (overridesError) {
    console.error(
      '[seo-academy] overrides lookup failed:',
      overridesError.message,
    );
  }

  const overrideByPath = new Map<
    string,
    { id: string; title: string | null; updated_at: string }
  >();
  (overrides ?? []).forEach((o) => {
    overrideByPath.set(o.path, {
      id: o.id,
      title: o.title,
      updated_at: o.updated_at,
    });
  });

  // ----------------------------------------------------------
  // Compose
  // ----------------------------------------------------------
  const rows: CourseSeoRow[] = courses.map((course: any) => {
    const path = `/academy/courses/${course.slug}`;
    const override = overrideByPath.get(path) ?? null;

    const lessonsCount = (course.academy_modules ?? []).reduce(
      (total: number, module: any) =>
        total + (module.academy_lessons?.length || 0),
      0,
    );

    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      status: course.status ?? null,
      difficulty: course.difficulty ?? null,
      category: course.category ?? null,
      is_free: course.is_free ?? true,
      is_featured: course.is_featured ?? false,
      price: course.price ?? null,
      currency: course.currency ?? null,
      created_at: course.created_at,
      updated_at: course.updated_at ?? null,
      lessons_count: lessonsCount,
      enrolled_count: course.academy_course_enrollments?.length || 0,

      has_override: override !== null,
      override_id: override?.id ?? null,
      override_title: override?.title ?? null,
      override_updated_at: override?.updated_at ?? null,
    };
  });

  if (hasOverride === 'yes') return rows.filter((r) => r.has_override);
  if (hasOverride === 'no') return rows.filter((r) => !r.has_override);

  return rows;
}
