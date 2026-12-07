// src/app/layout.tsx

import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css'; 

import { GoogleAnalytics } from '@next/third-parties/google';
import { ThemeProvider } from '@/providers/theme-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { CountryProvider } from '@/providers/country-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { LayoutContent } from '@/components/layout/layout-content';
import { cn } from '@/lib/utils/cn';


// CHANGED: import all site constants from single source of truth
import {
  SITE_URL,
  SITE_NAME,
  SITE_DEFAULT_TITLE,
  SITE_DEFAULT_DESCRIPTION,
  SITE_TITLE_TEMPLATE,
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_WIDTH,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_ALT,
  SITE_LOCALE,
  SITE_TWITTER,
  SITE_ORG,
} from '@/lib/constants/site';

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
    default: SITE_DEFAULT_TITLE,
    template: SITE_TITLE_TEMPLATE,
  },

  description: SITE_DEFAULT_DESCRIPTION,

  authors: [{ name: `${SITE_NAME} Team` }],
  creator: SITE_NAME,
  publisher: SITE_NAME,

  // ============================================================
  // ICONS
  // ============================================================

  icons: {
    icon: [
      { url: '/favicon.ICO', sizes: 'any' },
      { url: '/Logoicon.svg', type: 'image/svg+xml' },
    ],
    apple: {
      url: '/apple-touch-icon.png',
      sizes: '180x180',
      type: 'image/png',
    },
  },

  // CHANGED: Next.js serves /manifest.webmanifest from app/manifest.ts
  manifest: '/manifest.webmanifest',

  // ============================================================
  // ROBOTS
  // ============================================================
  //
  // NOTE: This is a permissive default. Individual routes are
  // expected to override this. Protected routes (/admin, /dashboard,
  // /sign-in, etc.) set `robots: { index: false }` in their own
  // layouts.
  //
  // We do NOT set a sitewide canonical here — every page must
  // declare its own canonical URL in its generateMetadata.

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
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_DEFAULT_TITLE,
    description: SITE_DEFAULT_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        width: SITE_OG_IMAGE_WIDTH,
        height: SITE_OG_IMAGE_HEIGHT,
        alt: SITE_OG_IMAGE_ALT,
        type: 'image/jpeg',
      },
    ],
  },

  // ============================================================
  // TWITTER / X
  // ============================================================

  twitter: {
    card: 'summary_large_image',
    title: SITE_DEFAULT_TITLE,
    description: SITE_DEFAULT_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        width: SITE_OG_IMAGE_WIDTH,
        height: SITE_OG_IMAGE_HEIGHT,
        alt: SITE_OG_IMAGE_ALT,
      },
    ],
    creator: SITE_TWITTER,
    site: SITE_TWITTER,
  },

  category: 'technology',
};

// ============================================================
// VIEWPORT
// ============================================================

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

// ============================================================
// JSON-LD — Organization + WebSite only
// ============================================================
//
// NOTE: This root JSON-LD is now MINIMAL and page-agnostic.
// Previously it also contained:
//   - a duplicate Organization block (removed)
//   - a hardcoded BreadcrumbList (removed — breadcrumbs are now
//     page-specific and will be rendered per-page in Phase B)
//   - a generic WebPage schema (removed — belongs on pages)
//
// Only the two schema types that are truly sitewide remain here.

const siteJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_ORG.name,
    url: SITE_ORG.url,
    logo: SITE_ORG.logo,
    description: SITE_DEFAULT_DESCRIPTION,
    email: SITE_ORG.email,
    sameAs: [...SITE_ORG.sameAs],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Support',
      email: SITE_ORG.email,
      availableLanguage: ['English'],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DEFAULT_DESCRIPTION,
    inLanguage: 'en',
    publisher: {
      '@type': 'Organization',
      name: SITE_ORG.name,
      url: SITE_ORG.url,
      logo: SITE_ORG.logo,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/jobs?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  },
];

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
      className={cn(inter.variable, plusJakarta.variable, 'antialiased')}
    >
      <head>
        {/* Root JSON-LD (Organization + WebSite only) */}
        {siteJsonLd.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}

        {/* CHANGED: removed placeholder verification meta tags */}
      </head>

      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <CountryProvider>
              <ToastProvider>
                <LayoutContent>{children}</LayoutContent>
              </ToastProvider>
            </CountryProvider>
          </AuthProvider>
        </ThemeProvider>
<GoogleAnalytics gaId="G-WM71RR2LMF" />
      </body>
    </html>
  );
}
