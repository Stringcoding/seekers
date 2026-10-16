// src/app/(public)/companies/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to /companies.
// All interactivity lives in <CompaniesContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import CompaniesContent from './companies-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/companies',
    contentMetadata: {
      title: 'AI Companies & Platforms Hiring Now',
      description:
        'Browse verified AI training platforms, research labs, and companies hiring remote AI talent. Compare pay rates, active openings, and country eligibility.',
    },
  });

  return {
    title: resolved.title ?? 'AI Companies & Platforms Hiring Now',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/companies`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/companies`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'AI Companies Directory',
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

export default function CompaniesPage() {
  return <CompaniesContent />;
}
