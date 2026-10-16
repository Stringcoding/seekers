// src/app/(public)/academy/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to /academy.
// All interactivity lives in <AcademyContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import AcademyContent from './academy-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/academy',
    contentMetadata: {
      title: 'AI Seeker Academy — Learn AI Skills & Get Certified',
      description:
        'Master AI training, prompt engineering, data annotation, and AI safety through structured courses. Build practical skills, pass assessments, and earn certifications with AI Seeker Academy.',
    },
  });

  return {
    title: resolved.title ?? 'AI Seeker Academy — Learn AI Skills & Get Certified',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/academy`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/academy`,
      type: 'website',
      ...(resolved.ogImage
        ? { images: [{ url: resolved.ogImage }] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      ...(resolved.ogImage ? { images: [resolved.ogImage] } : {}),
    },
  };
}

// ============================================================
// REVALIDATION
// ============================================================

export const revalidate = 300;

// ============================================================
// PAGE
// ============================================================

export default function AcademyPage() {
  return <AcademyContent />;
}
