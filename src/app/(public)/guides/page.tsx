// src/app/(public)/guides/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to /guides.
// All interactivity lives in <GuidesContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import GuidesContent from './guides-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/guides',
    contentMetadata: {
      title: 'AI Training Guides & Career Playbooks',
      description:
        'Field-tested guides for AI trainers and specialists. RLHF tutorials, qualification exam tips, prompt engineering playbooks, and model alignment frameworks.',
    },
  });

  return {
    title: resolved.title ?? 'AI Training Guides & Career Playbooks',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/guides`,
    },
    robots: {
      index: resolved.robotsIndex,
      follow: resolved.robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/guides`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'AI Training Guides & Career Playbooks',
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

export default function GuidesPage() {
  return <GuidesContent />;
}
