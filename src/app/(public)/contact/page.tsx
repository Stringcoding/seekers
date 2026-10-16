// src/app/(public)/contact/page.tsx
//
// SERVER COMPONENT.
//
// Exports generateMetadata so admin overrides can apply to /contact.
// Default is noindex,follow — a contact page has no business ranking,
// but its outbound links should still be crawled.
//
// All interactivity lives in <ContactContent /> (client).

import type { Metadata } from 'next';
import { resolveMetadata } from '@/lib/seo/resolve-metadata';
import { SITE_URL } from '@/lib/constants/site';
import ContactContent from './contact-content';

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata(): Promise<Metadata> {
  const resolved = await resolveMetadata({
    path: '/contact',
    contentMetadata: {
      title: 'Contact AI Seeker',
      description:
        'Get in touch with the AI Seeker team. Support for AI trainers, evaluators, enterprise partnerships, Academy appeals, and general inquiries.',
    },
  });

  // ----------------------------------------------------------
  // Default to noindex,follow unless an override has set
  // robots_index = true explicitly.
  //
  // resolveMetadata returns robotsIndex default = true. We flip
  // it here for /contact specifically, because the page is
  // support-only and offers no ranking value.
  // ----------------------------------------------------------
  const hasOverride = resolved.source.robots === 'override';
  const robotsIndex = hasOverride ? resolved.robotsIndex : false;
  const robotsFollow = resolved.robotsFollow;

  return {
    title: resolved.title ?? 'Contact AI Seeker',
    description: resolved.description ?? undefined,
    alternates: {
      canonical: resolved.canonical ?? `${SITE_URL}/contact`,
    },
    robots: {
      index: robotsIndex,
      follow: robotsFollow,
    },
    openGraph: {
      title: resolved.ogTitle ?? resolved.title ?? undefined,
      description:
        resolved.ogDescription ?? resolved.description ?? undefined,
      url: resolved.canonical ?? `${SITE_URL}/contact`,
      type: 'website',
      ...(resolved.ogImage
        ? {
            images: [
              {
                url: resolved.ogImage,
                width: 1200,
                height: 630,
                alt: 'Contact AI Seeker',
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

export default function ContactPage() {
  return <ContactContent />;
}
