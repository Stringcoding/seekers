// src/app/(public)/academy/courses/[courseId]/page.tsx
//
// SERVER COMPONENT.
//
// Route param [courseId] is actually the course SLUG, despite the
// name. This is a historical naming quirk in the codebase. The DB
// column is `slug`, and URLs are /academy/courses/{slug}.
//
// Responsibilities:
//   - Fetch course + modules + lessons server-side
//   - Fetch user's enrollment (if authenticated)
//   - Generate metadata (title, description, canonical, OG)
//   - Return 404 for missing/draft/archived courses
//   - Emit Course + BreadcrumbList JSON-LD
//   - Delegate interactivity to <CourseDetail /> (client)

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL, SITE_NAME, SITE_OG_IMAGE } from '@/lib/constants/site';


import CourseDetail from './course-detail';
import type { Course, Module, Enrollment } from './types';

// ============================================================
// SERVER FETCH
// ============================================================

async function fetchCourse(slug: string) {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // COURSE
  // ----------------------------------------------------------
  const { data: courseData, error: courseError } = await supabase
    .from('academy_courses')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (courseError) {
    console.error('[course-detail] Supabase error:', courseError);
    return null;
  }

  if (!courseData) {
    return null;
  }

  // ----------------------------------------------------------
  // MODULES + LESSONS
  // ----------------------------------------------------------
  const { data: modulesWithLessons } = await supabase
    .from('academy_modules')
    .select(`
      *,
      academy_lessons (
        *
      )
    `)
    .eq('course_id', courseData.id)
    .order('order_number', { ascending: true });

  const modules: Module[] = (modulesWithLessons ?? []).map((m: any) => {
    const lessons = (m.academy_lessons ?? []).sort(
      (a: any, b: any) => a.order_number - b.order_number,
    );

    return {
      ...m,
      lessons,
      progress: {
        total: lessons.length,
        completed: 0,
        percentage: 0,
      },
    };
  });

  const lessonsCount = modules.reduce(
    (total, m) => total + m.lessons.length,
    0,
  );

  // ----------------------------------------------------------
  // ENROLLED COUNT (for display)
  // ----------------------------------------------------------
  const { count: enrolledCount } = await supabase
    .from('academy_course_enrollments')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseData.id);

  const course: Course = {
    ...courseData,
    lessons_count: lessonsCount,
    enrolled_count: enrolledCount ?? 0,
    reviews_count: courseData.review_count ?? 0,
    views: 0,
  };

  return { course, modules };
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseId: string }>;
}): Promise<Metadata> {
  const { courseId: slug } = await params;

  const supabase = await createClient();

  const { data } = await supabase
    .from('academy_courses')
    .select(
      'title, short_description, description, slug, cover_image_url, thumbnail_url, difficulty',
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (!data) {
    return {
      title: 'Course not found',
      robots: { index: false, follow: false },
    };
  }

  // ----------------------------------------------------------
  // Content-derived fallback metadata
  // ----------------------------------------------------------
  const cleanDescription = (data.short_description || data.description || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 155);

  const contentDescription =
    cleanDescription || `Learn ${data.title} with AI Seeker Academy.`;

  const contentImage =
    data.cover_image_url || data.thumbnail_url || SITE_OG_IMAGE;

  // ----------------------------------------------------------
  // Resolve via the SEO admin system
  // ----------------------------------------------------------
  const resolved = await resolveMetadata({
    path: `/academy/courses/${slug}`,
    contentMetadata: {
      title: data.title,
      description: contentDescription,
      ogImage: contentImage,
    },
  });

  const canonical =
    resolved.canonical ?? `${SITE_URL}/academy/courses/${slug}`;

  return {
    title: resolved.title ?? data.title,
    description: resolved.description ?? contentDescription,
    alternates: { canonical },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? data.title,
      description:
        resolved.ogDescription ??
        resolved.description ??
        contentDescription,
      url: canonical,
      type: 'website',
      siteName: SITE_NAME,
      ...(resolved.ogImage
        ? { images: [{ url: resolved.ogImage }] }
        : contentImage
          ? { images: [{ url: contentImage }] }
          : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolved.ogTitle ?? resolved.title ?? data.title,
      description:
        resolved.ogDescription ??
        resolved.description ??
        contentDescription,
      ...(resolved.ogImage
        ? { images: [resolved.ogImage] }
        : contentImage
          ? { images: [contentImage] }
          : {}),
    },
  };
}
// ============================================================
// REVALIDATE
// ============================================================

export const revalidate = 600;

// ============================================================
// PAGE
// ============================================================

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId: slug } = await params;

  const result = await fetchCourse(slug);

  if (!result) {
    notFound();
  }

  const { course, modules } = result;

  // ----------------------------------------------------------
  // Check enrollment status server-side (for metadata purposes only;
  // client component re-verifies for UI state)
  // ----------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let enrollment: Enrollment | null = null;

  if (user) {
    const { data: enrollmentData } = await supabase
      .from('academy_course_enrollments')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .maybeSingle();

    enrollment = enrollmentData ?? null;
  }

  // ----------------------------------------------------------
  // JSON-LD: Course
  // ----------------------------------------------------------
  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description || course.short_description || course.title,
    url: `${SITE_URL}/academy/courses/${course.slug}`,
    ...(course.cover_image_url || course.thumbnail_url
      ? { image: course.cover_image_url || course.thumbnail_url }
      : {}),
    ...(course.instructor
      ? {
          provider: {
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_URL,
          },
          instructor: {
            '@type': 'Person',
            name: course.instructor,
          },
        }
      : {
          provider: {
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_URL,
          },
        }),
    ...(course.is_free || course.price === 0
      ? {
          offers: {
            '@type': 'Offer',
            price: 0,
            priceCurrency: course.currency || 'USD',
            availability: 'https://schema.org/InStock',
            category: 'Free',
          },
        }
      : {
          offers: {
            '@type': 'Offer',
            price: course.price,
            priceCurrency: course.currency || 'USD',
            availability: 'https://schema.org/InStock',
          },
        }),
    hasCourseInstance: [
      {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: `PT${Math.max(1, Math.round(course.estimated_duration / 60))}H`,
      },
    ],
  };

  // ----------------------------------------------------------
  // JSON-LD: BreadcrumbList
  // ----------------------------------------------------------
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Academy',
        item: `${SITE_URL}/academy`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Courses',
        item: `${SITE_URL}/academy/courses`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: course.title,
        item: `${SITE_URL}/academy/courses/${course.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CourseDetail
        course={course}
        modules={modules}
        initialEnrollment={enrollment}
        isAuthenticated={!!user}
      />
    </>
  );
}
