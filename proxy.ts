// proxy.ts
// Next.js 16 Proxy for Country Detection, URL Rewriting & Supabase Session Refresh
// Production-ready with error handling, caching, and performance optimizations
import { getCachedRedirects } from '@/lib/seo/redirects-cache';
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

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

    // ============================================================
    // 0. MANAGED REDIRECTS (runs first — fast path)
    // ============================================================
    //
    // Check the admin-managed redirect table before doing anything
    // else. If a match is found, return immediately. This is the
    // fastest possible path: no Supabase session refresh, no
    // country detection, no cache headers.
    //
    // The cache layer guarantees we don't query the DB on every
    // request. Worst-case cost is a Map lookup.

    try {
        const redirects = await getCachedRedirects();

        if (redirects.length > 0) {
            // Normalize: strip trailing slash so /about and /about/ match
            const normalizedPath =
                pathname.endsWith('/') && pathname.length > 1
                    ? pathname.slice(0, -1)
                    : pathname;

            const match = redirects.find((r) => {
                const src = r.source_path.endsWith('/')
                    ? r.source_path.slice(0, -1)
                    : r.source_path;
                return src === normalizedPath;
            });

            if (match) {
                // Build absolute destination URL. Preserve query string.
                let targetUrl: string;
                if (/^https?:\/\//i.test(match.destination_path)) {
                    targetUrl = match.destination_path;
                } else {
                    targetUrl = new URL(
                        match.destination_path,
                        request.url,
                    ).toString();
                }

                // Preserve the incoming query string unless the
                // destination already contains one.
                if (!targetUrl.includes('?') && url.search) {
                    targetUrl += url.search;
                }

                return NextResponse.redirect(targetUrl, match.status_code);
            }
        }
    } catch (err) {
        // Never let a redirect lookup failure break the request.
        // Log and fall through to normal handling.
        console.error('[proxy] Redirect lookup failed:', err);
    }

    // ============================================================
    // 1. SUPABASE SESSION REFRESH
    // ============================================================
    //
    // @supabase/ssr requires that cookies be refreshed on every
    // navigation. The documented pattern is:
    //
    //   1. Create a mutable response.
    //   2. Create a Supabase client whose cookie adapter reads from
    //      `request.cookies` and writes to BOTH `request.cookies`
    //      (so downstream code sees fresh values) and the response
    //      (so the browser stores the rotated tokens).
    //   3. Call supabase.auth.getUser() — this is what actually
    //      triggers the token rotation if the access token has
    //      expired and a valid refresh token exists.
    //
    // IMPORTANT:
    //   - We do NOT make any authorization decisions in the proxy.
    //     Route-level guards and RLS are still the source of truth.
    //   - We do NOT block the request on auth failure. A user
    //     with no session still gets the page; the page decides
    //     whether to redirect to /sign-in.
    //   - Errors are swallowed after logging so a transient
    //     Supabase hiccup does not take down the whole site.
    //
    // This satisfies brief §7 (session management) and §8
    // (session refresh continues to work).

    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        console.error(
            '❌ [Proxy] Missing Supabase environment variables. Session refresh skipped.'
        );
    } else {
        try {
            const supabase = createServerClient(
                supabaseUrl,
                supabaseAnonKey,
                {
                    cookies: {
                        getAll() {
                            return request.cookies.getAll();
                        },
                        setAll(cookiesToSet) {
                            // Mirror cookies onto the incoming request
                            // so downstream server components reading
                            // `cookies()` see the rotated values.
                            cookiesToSet.forEach(
                                ({ name, value }) => {
                                    request.cookies.set(name, value);
                                }
                            );

                            // Rebuild the outgoing response so it
                            // carries the refreshed cookies back to
                            // the browser.
                            response = NextResponse.next({
                                request: {
                                    headers: request.headers,
                                },
                            });

                            cookiesToSet.forEach(
                                ({ name, value, options }) => {
                                    response.cookies.set(
                                        name,
                                        value,
                                        options
                                    );
                                }
                            );
                        },
                    },
                }
            );

            // getUser() refreshes the session if needed.
            // Do not remove this call or the `await` — without it,
            // Supabase does not have an opportunity to rotate
            // expired tokens, and long sessions will silently
            // drop to unauthenticated on the next request.
            const { error: authError } =
                await supabase.auth.getUser();

            if (authError) {
                // Expected for anonymous visitors — no log spam.
                // Only log unexpected shapes (network, config).
                const code = (authError as { code?: string }).code;
                if (
                    code !== 'no_session' &&
                    code !== 'session_not_found' &&
                    code !== 'refresh_token_not_found'
                ) {
                    console.error(
                        '❌ [Proxy] Supabase session refresh error:',
                        authError.message
                    );
                }
            }
        } catch (error) {
            console.error(
                '❌ [Proxy] Unexpected error during Supabase session refresh:',
                error
            );
            // Swallow — continue without refreshing.
        }
    }

    // ============================================================
    // 2. DETECT COUNTRY
    // ============================================================

    try {
        const detectedCountry = getDetectedCountry(request);
        const cookieCountry = getCookieCountry(request);

        // Use cookie if available, otherwise detected
        const effectiveCountry = cookieCountry || detectedCountry;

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

export const runtime = 'edge';
export const preferredRegion = 'auto';
