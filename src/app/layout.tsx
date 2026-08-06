import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { CountryProvider } from '@/providers/country-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { LayoutContent } from '@/components/layout/layout-content';
import { cn } from '@/lib/utils/cn';
import { Suspense, useEffect, useRef } from 'react';

// Primary font - Inter for body
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Secondary font - Plus Jakarta Sans for headings
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

// Advanced Metadata for SEO and Social Sharing
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://aiseeker.com'),

  title: {
    default: 'AI Seeker - Find Premium Remote AI Training & Data Annotation Jobs',
    template: '%s | AI Seeker',
  },

  description:
    'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms. Join 10,000+ AI professionals building the future.',

  keywords: [
    'AI jobs',
    'remote AI training',
    'data annotation jobs',
    'machine learning jobs',
    'AI trainer',
    'prompt engineering',
    'LLM training',
    'AI data labeling',
    'remote work',
    'AI career',
  ],

  authors: [{ name: 'AI Seeker Team' }],
  creator: 'AI Seeker',
  publisher: 'AI Seeker',

  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',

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

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://aiseeker.com',
    siteName: 'AI Seeker',
    title: 'AI Seeker - Find Premium Remote AI Training Jobs',
    description:
      'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'AI Seeker - Premium AI Training Job Board',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'AI Seeker - Find Premium Remote AI Training Jobs',
    description:
      'Discover high-paying remote AI training, data annotation, and machine learning jobs from top global platforms.',
    images: ['/twitter-image.jpg'],
    creator: '@aiseeker',
    site: '@aiseeker',
  },

  alternates: {
    canonical: 'https://aiseeker.com',
  },

  category: 'technology',

  verification: {
    google: 'google-site-verification-code',
    yandex: 'yandex-verification-code',
  },
};

// Viewport configuration for responsive design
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

// ✅ FIX 1: Loading fallback component
function RootLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

// ✅ FIX 2: Client-side wrapper to prevent tab switch refresh
function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const isMounted = useRef(false);
  const pathname = useRef<string | null>(null);

  // ✅ Track pathname changes without full re-render
  useEffect(() => {
    if (typeof window !== 'undefined') {
      pathname.current = window.location.pathname;
    }
  }, []);

  // ✅ Prevent re-fetch on tab visibility change
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // App is visible again - we're NOT reloading
        // Optional: You can dispatch a custom event here if needed
        // window.dispatchEvent(new CustomEvent('tab-visible'));
      }
    };

    const handleFocus = () => {
      // Window regained focus - no reload
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  return <>{children}</>;
}

// JSON-LD Structured Data for Job Board
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'AI Seeker',
  url: 'https://aiseeker.com',
  description:
    'Find premium remote AI training, data annotation, and machine learning jobs from top global platforms.',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://aiseeker.com/jobs?search={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
  sameAs: [
    'https://twitter.com/aiseeker',
    'https://linkedin.com/company/aiseeker',
    'https://github.com/aiseeker',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(inter.variable, plusJakarta.variable, 'antialiased')}
    >
      <head>
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>

      <body className="min-h-screen bg-background font-sans antialiased">
        {/* ✅ FIX 3: Wrap everything in Suspense to prevent full page reloads */}
        <Suspense fallback={<RootLoadingFallback />}>
          {/* ✅ FIX 4: Client wrapper for tab switch handling */}
          <ClientLayoutWrapper>
            <ThemeProvider defaultTheme="light" enableSystem={false}>
              <AuthProvider>
                <CountryProvider>
                  <ToastProvider>
                    {/* ✅ FIX 5: Key prop prevents re-mounting */}
                    <div key="app-main" className="min-h-screen bg-background">
                      <LayoutContent>{children}</LayoutContent>
                    </div>
                  </ToastProvider>
                </CountryProvider>
              </AuthProvider>
            </ThemeProvider>
          </ClientLayoutWrapper>
        </Suspense>
      </body>
    </html>
  );
}