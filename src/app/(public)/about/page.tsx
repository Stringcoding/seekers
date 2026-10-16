// src/app/(public)/about/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to /about.
// All interactivity lives in <AboutContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import AboutContent from './about-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/about',
    contentMetadata: {
      title: 'About AI Seeker',
      description:
        'AI Seeker connects elite STEM experts, developers, linguists, and researchers with frontier AI training platforms worldwide. Learn about our mission, values, and team.',
    },
  });

  return {
    title: resolved.title ?? 'About AI Seeker',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/about`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/about`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'About AI Seeker',
              },
            ],
          }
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

export const revalidate = 600;

// ============================================================
// PAGE
// ============================================================

export default function AboutPage() {
  return <AboutContent />;
}
