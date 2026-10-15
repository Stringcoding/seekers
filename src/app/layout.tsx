// app/layout.tsx

import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { CountryProvider } from '@/providers/country-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { LayoutContent } from '@/components/layout/layout-content';
import { cn } from '@/lib/utils/cn';

// ============================================================
// SITE CONFIGURATION
// ============================================================

const SITE_URL = 'https://aiseeker.online';
const SITE_NAME = 'AI Seeker';
const SITE_TITLE =
  'AI Seeker - Find Premium Remote AI Training & Data Annotation Jobs';
const SITE_DESCRIPTION =
  'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms. Join 10,000+ AI professionals building the future.';
const OG_IMAGE = `${SITE_URL}/og-image.JPG`;

// ============================================================
// FONTS
// ============================================================

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

// ============================================================
// METADATA
// ============================================================

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: SITE_TITLE,
    template: '%s | AI Seeker',
  },

  description: SITE_DESCRIPTION,

  keywords: [
    'AI jobs',
    'remote AI jobs',
    'remote AI training',
    'data annotation jobs',
    'data labeling jobs',
    'machine learning jobs',
    'AI trainer jobs',
    'AI training jobs',
    'prompt engineering jobs',
    'LLM training',
    'AI data labeling',
    'remote work',
    'AI career',
    'artificial intelligence jobs',
  ],

  authors: [
    {
      name: 'AI Seeker Team',
    },
  ],

  creator: SITE_NAME,
  publisher: SITE_NAME,

  // ============================================================
  // ICONS
  // ============================================================

  icons: {
    icon: [
      {
        url: '/favicon.ico',
        sizes: 'any',
      },
      {
        url: '/Logoicon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: {
      url: '/apple-touch-icon.png',
      sizes: '180x180',
      type: 'image/png',
    },
  },

  manifest: '/manifest.json',

  // ============================================================
  // ROBOTS
  // ============================================================

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // ============================================================
  // OPEN GRAPH
  // ============================================================

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'AI Seeker - Find Premium Remote AI Training Jobs',
    description:
      'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms.',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'AI Seeker - Premium AI Training Job Board',
        type: 'image/jpeg',
      },
    ],
  },

  // ============================================================
  // TWITTER / X
  // ============================================================

  twitter: {
    card: 'summary_large_image',
    title: 'AI Seeker - Find Premium Remote AI Training Jobs',
    description:
      'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms.',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'AI Seeker - Premium AI Training Job Board',
      },
    ],
    creator: '@aiseeker',
    site: '@aiseeker',
  },

  // ============================================================
  // CANONICAL
  // ============================================================

  alternates: {
    canonical: SITE_URL,
  },

  // ============================================================
  // CATEGORY
  // ============================================================

  category: 'technology',

  // ============================================================
  // VERIFICATION
  // ============================================================

  verification: {
    google: 'your-google-site-verification-code-here',
    yandex: 'your-yandex-verification-code-here',
  },
};

// ============================================================
// VIEWPORT
// ============================================================

export const viewport: Viewport = {
  themeColor: [
    {
      media: '(prefers-color-scheme: light)',
      color: '#ffffff',
    },
    {
      media: '(prefers-color-scheme: dark)',
      color: '#0a0a0a',
    },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

// ============================================================
// JSON-LD STRUCTURED DATA
// ============================================================

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,

  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/jobs?search={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },

  sameAs: [
    'https://twitter.com/aiseeker',
    'https://linkedin.com/company/aiseeker',
    'https://github.com/aiseeker',
  ],

  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/Logoicon.svg`,
    },
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  },

  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Jobs',
        item: `${SITE_URL}/jobs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'AI Training',
        item: `${SITE_URL}/jobs?category=ai-training`,
      },
    ],
  },
};

// ============================================================
// ROOT LAYOUT
// ============================================================
//
// This is the ROOT layout. It provides:
//   - HTML document structure (<html>, <body>)
//   - Global fonts (Inter, Plus Jakarta Sans)
//   - Global SEO metadata + JSON-LD
//   - App-wide providers (Theme, Auth, Country, Toast)
//   - <LayoutContent>, which renders the public Header + Footer
//     on public routes and skips chrome on protected/auth routes.
//
// <LayoutContent> is pathname-aware:
//   - Renders Header + Footer on public routes:
//       /, /jobs, /about, /academy, /blog, /companies, ...
//   - Returns children untouched (no chrome) on protected routes:
//       /dashboard/*, /admin/*
//     so those layouts can render their own chrome.
//   - Returns children untouched on auth routes:
//       /sign-in, /sign-up, /forgot-password, /reset-password,
//       /verify-email, /auth/*
//
// This is what prevents the public header/footer from flashing
// on /admin or /dashboard before route-level guards run.
//
// ============================================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        inter.variable,
        plusJakarta.variable,
        'antialiased'
      )}
    >
      <head>
        {/* Main JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />

        {/* Organization JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/Logoicon.svg`,
              description: SITE_DESCRIPTION,
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'Customer Support',
                email: 'support@aiseeker.com',
                availableLanguage: ['English'],
              },
              sameAs: [
                'https://twitter.com/aiseeker',
                'https://linkedin.com/company/aiseeker',
                'https://github.com/aiseeker',
              ],
            }),
          }}
        />

        {/* WebPage Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: SITE_TITLE,
              description: SITE_DESCRIPTION,
              url: SITE_URL,
              inLanguage: 'en-US',
              about: {
                '@type': 'Thing',
                name: 'AI Jobs & Training',
              },
            }),
          }}
        />

        {/* Bing Verification */}
        <meta
          name="msvalidate.01"
          content="your-bing-verification-code-here"
        />

        {/* Facebook Domain Verification */}
        <meta
          name="facebook-domain-verification"
          content="your-facebook-code-here"
        />
      </head>

      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          defaultTheme="light"
          enableSystem={false}
        >
          <AuthProvider>
            <CountryProvider>
              <ToastProvider>
                <LayoutContent>
                  {children}
                </LayoutContent>
              </ToastProvider>
            </CountryProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
