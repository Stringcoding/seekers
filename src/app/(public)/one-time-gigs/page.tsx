// src/app/(public)/one-time-gigs/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to
// /one-time-gigs. All interactivity lives in
// <OneTimeGigsContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import OneTimeGigsContent from './one-time-gigs-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/one-time-gigs',
    contentMetadata: {
      title: 'One-Time AI Gigs & Paid Research Tasks',
      description:
        'Browse paid one-time AI gigs, research studies, and micro-tasks. Interviews, surveys, evaluations, and expert tasks from leading AI platforms.',
    },
  });

  return {
    title: resolved.title ?? 'One-Time AI Gigs & Paid Research Tasks',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/one-time-gigs`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/one-time-gigs`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'One-Time AI Gigs & Paid Research Tasks',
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

export default function OneTimeGigsPage() {
  return <OneTimeGigsContent />;
}
