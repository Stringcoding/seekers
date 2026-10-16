// src/app/(public)/full-time-roles/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to
// /full-time-roles. All interactivity lives in
// <FullTimeRolesContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import FullTimeRolesContent from './full-time-roles-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/full-time-roles',
    contentMetadata: {
      title: 'Full-Time AI Jobs & Careers',
      description:
        'Browse verified full-time AI roles — AI training, machine learning, prompt engineering, and data science positions at leading global AI companies.',
    },
  });

  return {
    title: resolved.title ?? 'Full-Time AI Jobs & Careers',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/full-time-roles`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/full-time-roles`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'Full-Time AI Jobs & Careers',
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

export const revalidate = 300;

// ============================================================
// PAGE
// ============================================================

export default function FullTimeRolesPage() {
  return <FullTimeRolesContent />;
}
