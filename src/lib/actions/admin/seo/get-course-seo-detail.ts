'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoPageOverride } from '@/types/seo';

export interface CourseSeoDetail {
  course: {
    id: string;
    title: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    status: string | null;
    difficulty: string | null;
    category: string | null;
    is_free: boolean;
    is_featured: boolean;
    price: number | null;
    currency: string | null;
    estimated_duration: number | null;
    thumbnail_url: string | null;
    cover_image_url: string | null;
    instructor: string | null;
    created_at: string;
    updated_at: string | null;
  };
  override: SeoPageOverride | null;
  path: string;
  shouldIndex: boolean;
  noindexReason: string | null;
}

export async function getCourseSeoDetail(
  courseId: string,
): Promise<CourseSeoDetail | null> {
  const supabase = await createClient();

  const { data: course, error: courseError } = await supabase
    .from('academy_courses')
    .select(
      `
        id,
        title,
        slug,
        short_description,
        description,
        status,
        difficulty,
        category,
        is_free,
        is_featured,
        price,
        currency,
        estimated_duration,
        thumbnail_url,
        cover_image_url,
        instructor,
        created_at,
        updated_at
      `,
    )
    .eq('id', courseId)
    .maybeSingle();

  if (courseError) {
    console.error(
      '[seo-academy] getCourseSeoDetail failed:',
      courseError.message,
    );
    return null;
  }

  if (!course) return null;

  const path = `/academy/courses/${course.slug}`;

  const { data: override } = await supabase
    .from('seo_page_overrides')
    .select('*')
    .eq('path', path)
    .is('deleted_at', null)
    .maybeSingle();

  // ----------------------------------------------------------
  // Index policy
  // ----------------------------------------------------------
  const isPublished = course.status === 'published';
  const hasDescription = Boolean(
    course.short_description?.trim() || course.description?.trim(),
  );

  let shouldIndex = true;
  let noindexReason: string | null = null;

  if (!isPublished) {
    shouldIndex = false;
    noindexReason = `Course status is "${course.status}" — only published courses are indexed.`;
  } else if (!hasDescription) {
    shouldIndex = false;
    noindexReason =
      'Course has no description — thin content should not be indexed.';
  }

  return {
    course: {
      id: course.id,
      title: course.title,
      slug: course.slug,
      short_description: course.short_description,
      description: course.description,
      status: course.status ?? null,
      difficulty: course.difficulty ?? null,
      category: course.category ?? null,
      is_free: course.is_free ?? true,
      is_featured: course.is_featured ?? false,
      price: course.price ?? null,
      currency: course.currency ?? null,
      estimated_duration: course.estimated_duration ?? null,
      thumbnail_url: course.thumbnail_url,
      cover_image_url: course.cover_image_url,
      instructor: course.instructor,
      created_at: course.created_at,
      updated_at: course.updated_at ?? null,
    },
    override: (override as SeoPageOverride) ?? null,
    path,
    shouldIndex,
    noindexReason,
  };
}
