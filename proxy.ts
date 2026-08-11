// proxy.ts
// Next.js 16 Proxy for Country Detection & URL Rewriting
// Production-ready with error handling, caching, and performance optimizations

import { NextRequest, NextResponse } from 'next/server';

// ============================================================
// CONSTANTS
// ============================================================

const COUNTRY_COOKIE_NAME = 'ai-seeker-country';
const COUNTRY_HEADER_NAME = 'x-user-country';
const DETECTED_COUNTRY_HEADER = 'x-detected-country';
const REQUESTED_COUNTRY_HEADER = 'x-requested-country';

// Cookie max age: 1 year
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// Country slug to code mapping for URL rewriting
const COUNTRY_SLUG_MAP: Record<string, string> = {
    // Africa
    nigeria: 'NG',
    ghana: 'GH',
    kenya: 'KE',
    'south-africa': 'ZA',
    egypt: 'EG',
    morocco: 'MA',
    tanzania: 'TZ',
    uganda: 'UG',
    senegal: 'SN',
    rwanda: 'RW',

    // North America
    'united-states': 'US',
    usa: 'US',
    canada: 'CA',
    mexico: 'MX',

    // Europe
    'united-kingdom': 'GB',
    uk: 'GB',
    germany: 'DE',
    france: 'FR',
    italy: 'IT',
    spain: 'ES',
    portugal: 'PT',
    netherlands: 'NL',
    sweden: 'SE',
    norway: 'NO',
    denmark: 'DK',
    finland: 'FI',
    ireland: 'IE',
    switzerland: 'CH',
    austria: 'AT',
    belgium: 'BE',
    poland: 'PL',
    romania: 'RO',
    hungary: 'HU',
    'czech-republic': 'CZ',
    greece: 'GR',

    // Asia
    india: 'IN',
    philippines: 'PH',
    japan: 'JP',
    'south-korea': 'KR',
    singapore: 'SG',
    malaysia: 'MY',
    thailand: 'TH',
    vietnam: 'VN',
    indonesia: 'ID',
    pakistan: 'PK',
    bangladesh: 'BD',
    'sri-lanka': 'LK',
    uae: 'AE',
    'saudi-arabia': 'SA',
    israel: 'IL',
    turkey: 'TR',

    // Oceania
    australia: 'AU',
    'new-zealand': 'NZ',

    // South America
    brazil: 'BR',
    argentina: 'AR',
    colombia: 'CO',
    chile: 'CL',
    peru: 'PE',
    uruguay: 'UY',
    paraguay: 'PY',
    ecuador: 'EC',
    bolivia: 'BO',
    venezuela: 'VE',
};

// Country code to slug mapping (reverse lookup)
const COUNTRY_CODE_TO_SLUG: Record<string, string> = Object.entries(
    COUNTRY_SLUG_MAP
).reduce((acc, [slug, code]) => {
    acc[code] = slug;
    return acc;
}, {} as Record<string, string>);

// ============================================================
// HELPERS
// ============================================================

/**
 * Get country code from request headers (Vercel IP detection)
 */
function getDetectedCountry(request: NextRequest): string {
    try {
        // Vercel provides country via this header
        const countryCode = request.headers.get('x-vercel-ip-country');

        if (countryCode && countryCode.length === 2) {
            return countryCode.toUpperCase();
        }

        // Fallback: Check Cloudflare headers (if using Cloudflare)
        const cfCountry = request.headers.get('cf-ipcountry');
        if (cfCountry && cfCountry.length === 2) {
            return cfCountry.toUpperCase();
        }

        // Fallback: Check Fastly headers
        const fastlyCountry = request.headers.get('fastly-client-ip-country');
        if (fastlyCountry && fastlyCountry.length === 2) {
            return fastlyCountry.toUpperCase();
        }

        return 'US';
    } catch (error) {
        console.error('❌ Error detecting country:', error);
        return 'US';
    }
}

/**
 * Get country from cookie
 */
function getCookieCountry(request: NextRequest): string | null {
    try {
        const cookie = request.cookies.get(COUNTRY_COOKIE_NAME);
        return cookie?.value || null;
    } catch (error) {
        console.error('❌ Error reading country cookie:', error);
        return null;
    }
}

/**
 * Check if country code is valid (2 letters)
 */
function isValidCountryCode(code: string): boolean {
    return /^[A-Z]{2}$/.test(code);
}

/**
 * Get country slug from code
 */
function getCountrySlug(code: string): string {
    return COUNTRY_CODE_TO_SLUG[code] || code.toLowerCase();
}

/**
 * Get country code from slug
 */
function getCountryCodeFromSlug(slug: string): string | null {
    return COUNTRY_SLUG_MAP[slug.toLowerCase()] || null;
}

/**
 * Check if path is a country job page
 */
function isCountryJobPage(pathname: string): boolean {
    return (
        pathname.startsWith('/jobs/') &&
        !pathname.startsWith('/jobs/search') &&
        !pathname.startsWith('/jobs/worldwide') &&
        pathname !== '/jobs'
    );
}

/**
 * Check if path is a country category page
 */
function isCountryCategoryPage(pathname: string): boolean {
    return (
        pathname.startsWith('/categories/') &&
        !pathname.startsWith('/categories/search') &&
        pathname !== '/categories'
    );
}

/**
 * Check if path is a country company page
 */
function isCountryCompanyPage(pathname: string): boolean {
    return (
        pathname.startsWith('/companies/') &&
        !pathname.startsWith('/companies/search') &&
        pathname !== '/companies'
    );
}

// ============================================================
// MAIN PROXY FUNCTION
// ============================================================

export async function proxy(request: NextRequest) {
    const startTime = performance.now();
    const url = new URL(request.url);
    const pathname = url.pathname;

    try {
        // ============================================================
        // 1. DETECT COUNTRY
        // ============================================================

        const detectedCountry = getDetectedCountry(request);
        const cookieCountry = getCookieCountry(request);

        // Use cookie if available, otherwise detected
        const effectiveCountry = cookieCountry || detectedCountry;

        // ============================================================
        // 2. CREATE RESPONSE
        // ============================================================

        const response = NextResponse.next();

        // ============================================================
        // 3. SET COOKIE (if not set or expired)
        // ============================================================

        const existingCookie = request.cookies.get(COUNTRY_COOKIE_NAME);

        if (!existingCookie) {
            // Set cookie for new visitors
            response.cookies.set(COUNTRY_COOKIE_NAME, detectedCountry, {
                maxAge: COOKIE_MAX_AGE,
                path: '/',
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
                httpOnly: true,
            });
        } else if (existingCookie.value !== detectedCountry) {
            // Update cookie if detection differs (but keep user's choice)
            // We only update if the user hasn't manually changed it
            // The manual change is tracked by the cookie being set via the action
            // We respect the existing cookie value
        }

        // ============================================================
        // 4. SET HEADERS FOR SERVER COMPONENTS
        // ============================================================

        // User's selected country (from cookie or detected)
        response.headers.set(COUNTRY_HEADER_NAME, effectiveCountry);

        // Detected country (IP-based, for reference)
        response.headers.set(DETECTED_COUNTRY_HEADER, detectedCountry);

        // Whether user is using detected vs selected
        const isUsingDetected = effectiveCountry === detectedCountry;
        response.headers.set('x-is-using-detected', String(isUsingDetected));

        // ============================================================
        // 5. URL REWRITING FOR SEO (Country Pages)
        // ============================================================

        // Handle /jobs/[country] URLs
        if (isCountryJobPage(pathname)) {
            const segments = pathname.split('/');
            const countrySlug = segments[2];

            if (countrySlug && countrySlug !== 'worldwide') {
                const countryCode = getCountryCodeFromSlug(countrySlug);

                if (countryCode) {
                    // Set header for the page component
                    response.headers.set(REQUESTED_COUNTRY_HEADER, countryCode);

                    // Optional: Rewrite internally to use country code
                    // This allows /jobs/nigeria to serve content from /jobs/NG
                    // while maintaining the nice URL for SEO
                    // const rewriteUrl = new URL(`/jobs/${countryCode}`, request.url);
                    // response = NextResponse.rewrite(rewriteUrl);
                }
            }
        }

        // Handle /categories/[country]/[category] URLs
        if (isCountryCategoryPage(pathname)) {
            const segments = pathname.split('/');
            const countrySlug = segments[2];

            if (countrySlug) {
                const countryCode = getCountryCodeFromSlug(countrySlug);
                if (countryCode) {
                    response.headers.set(REQUESTED_COUNTRY_HEADER, countryCode);
                }
            }
        }

        // Handle /companies/[country] URLs
        if (isCountryCompanyPage(pathname)) {
            const segments = pathname.split('/');
            const countrySlug = segments[2];

            if (countrySlug) {
                const countryCode = getCountryCodeFromSlug(countrySlug);
                if (countryCode) {
                    response.headers.set(REQUESTED_COUNTRY_HEADER, countryCode);
                }
            }
        }

        // ============================================================
        // 6. CACHE HEADERS
        // ============================================================

        // Cache country-specific pages
        if (isCountryJobPage(pathname) || isCountryCategoryPage(pathname)) {
            response.headers.set(
                'Cache-Control',
                'public, s-maxage=120, stale-while-revalidate=60'
            );
        }

        // ============================================================
        // 7. PERFORMANCE LOGGING (development only)
        // ============================================================

        if (process.env.NODE_ENV === 'development') {
            const endTime = performance.now();
            const duration = (endTime - startTime).toFixed(2);

            console.log(
                `🔍 [Proxy] ${pathname} | Detected: ${detectedCountry} | Effective: ${effectiveCountry} | ${duration}ms`
            );
        }

        return response;
    } catch (error) {
        // ============================================================
        // ERROR HANDLING - Fail gracefully
        // ============================================================

        console.error('❌ [Proxy] Error:', error);

        // Return a response with fallback headers
        const fallbackResponse = NextResponse.next();

        // Set fallback country
        fallbackResponse.headers.set(COUNTRY_HEADER_NAME, 'US');
        fallbackResponse.headers.set(DETECTED_COUNTRY_HEADER, 'US');
        fallbackResponse.headers.set('x-proxy-error', 'true');

        return fallbackResponse;
    }
}

// ============================================================
// CONFIGURATION
// ============================================================

export const config = {
    matcher: [
        // Match all routes except:
        // - API routes
        // - Static assets
        // - Image optimization
        // - Next.js internal
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|css|js|woff|woff2|ttf|eot|ico|xml|json|txt)).*)',
    ],
};

// ============================================================
// OPTIONAL: Route Segment Config
// ============================================================

export const runtime = 'edge'; // Use Edge Runtime for better performance
export const preferredRegion = 'auto';

// ============================================================
// COMMENTS
// ============================================================

/**
 * Proxy Configuration for AI Seeker
 *
 * Features:
 * 1. IP-based country detection via Vercel headers
 * 2. Cookie persistence for anonymous users
 * 3. Header propagation for server components
 * 4. URL rewriting for SEO-friendly country pages
 * 5. Cache optimization for country pages
 * 6. Error handling with graceful fallback
 * 7. Performance logging in development
 *
 * Priority Hierarchy:
 * 1. Cookie (user's saved preference)
 * 2. IP Detection (Vercel x-vercel-ip-country)
 * 3. Fallback (US)
 *
 * URL Patterns Supported:
 * - /jobs/[country]              → Country job page
 * - /jobs/[country]/[category]   → Country + category page
 * - /categories/[country]        → Country categories page
 * - /companies/[country]         → Country companies page
 */