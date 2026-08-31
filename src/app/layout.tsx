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

const SITE_URL = 'https://seekers-theta.vercel.app';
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
    // Replace these with your real verification codes
    // when you have them.
    google: 'google-site-verification-code',
    yandex: 'yandex-verification-code',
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

  description:
    'Find premium remote AI training, data annotation, and machine learning jobs from top global platforms.',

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
};

// ============================================================
// ROOT LAYOUT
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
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