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
        const countryCode = request.headers.get('x-vercel-ip-country');
        if (countryCode && countryCode.length === 2) {
            return countryCode.toUpperCase();
        }
        const cfCountry = request.headers.get('cf-ipcountry');
        if (cfCountry && cfCountry.length === 2) {
            return cfCountry.toUpperCase();
        }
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

function getCookieCountry(request: NextRequest): string | null {
    try {
        const cookie = request.cookies.get(COUNTRY_COOKIE_NAME);
        return cookie?.value || null;
    } catch (error) {
        return null;
    }
}

function isValidCountryCode(code: string): boolean {
    return /^[A-Z]{2}$/.test(code);
}

function getCountrySlug(code: string): string {
    return COUNTRY_CODE_TO_SLUG[code] || code.toLowerCase();
}

function getCountryCodeFromSlug(slug: string): string | null {
    return COUNTRY_SLUG_MAP[slug.toLowerCase()] || null;
}

function isCountryJobPage(pathname: string): boolean {
    return (
        pathname.startsWith('/jobs/') &&
        !pathname.startsWith('/jobs/search') &&
        !pathname.startsWith('/jobs/worldwide') &&
        pathname !== '/jobs'
    );
}

function isCountryCategoryPage(pathname: string): boolean {
    return (
        pathname.startsWith('/categories/') &&
        !pathname.startsWith('/categories/search') &&
        pathname !== '/categories'
    );
}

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
    // 0. SECURITY: BLOCK DIRECT ACCESS TO /admin
    // ============================================================
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        // Silently return 404 Not Found to hide the admin panel
        return new NextResponse(null, { status: 404 });
    }

    // ============================================================
    // 0.1 SECURITY: FORCE ADMIN LOGIN REDIRECT FOR /control-center
    // ============================================================
    // If someone tries to access /control-center without a Supabase 
    // auth cookie, we redirect them to the sign-in page with the 
    // correct ?redirect= parameter so the UI hides public options.
    if (pathname === '/control-center') {
        const hasAuthCookie = request.cookies.getAll().some(cookie => cookie.name.startsWith('sb-'));
        
        if (!hasAuthCookie) {
            return NextResponse.redirect(new URL('/sign-in?redirect=/control-center', request.url));
        }
    }

    // ============================================================
    // 0.5 MANAGED REDIRECTS (runs first — fast path)
    // ============================================================
    try {
        const redirects = await getCachedRedirects();

        if (redirects.length > 0) {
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
                let targetUrl: string;
                if (/^https?:\/\//i.test(match.destination_path)) {
                    targetUrl = match.destination_path;
                } else {
                    targetUrl = new URL(
                        match.destination_path,
                        request.url,
                    ).toString();
                }

                if (!targetUrl.includes('?') && url.search) {
                    targetUrl += url.search;
                }

                return NextResponse.redirect(targetUrl, match.status_code);
            }
        }
    } catch (err) {
        console.error('[proxy] Redirect lookup failed:', err);
    }

    // ============================================================
    // 1. SUPABASE SESSION REFRESH
    // ============================================================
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
                            cookiesToSet.forEach(
                                ({ name, value }) => {
                                    request.cookies.set(name, value);
                                }
                            );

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

            const { error: authError } = await supabase.auth.getUser();

            if (authError) {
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
        }
    }

    // ============================================================
    // 2. DETECT COUNTRY
    // ============================================================

    try {
        const detectedCountry = getDetectedCountry(request);
        const cookieCountry = getCookieCountry(request);
        const effectiveCountry = cookieCountry || detectedCountry;

        // 3. SET COOKIE
        const existingCookie = request.cookies.get(COUNTRY_COOKIE_NAME);

        if (!existingCookie) {
            response.cookies.set(COUNTRY_COOKIE_NAME, detectedCountry, {
                maxAge: COOKIE_MAX_AGE,
                path: '/',
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
                httpOnly: true,
            });
        }

        // 4. SET HEADERS FOR SERVER COMPONENTS
        response.headers.set(COUNTRY_HEADER_NAME, effectiveCountry);
        response.headers.set(DETECTED_COUNTRY_HEADER, detectedCountry);
        const isUsingDetected = effectiveCountry === detectedCountry;
        response.headers.set('x-is-using-detected', String(isUsingDetected));

        // 5. URL REWRITING FOR SEO (Country Pages)
        if (isCountryJobPage(pathname)) {
            const segments = pathname.split('/');
            const countrySlug = segments[2];
            if (countrySlug && countrySlug !== 'worldwide') {
                const countryCode = getCountryCodeFromSlug(countrySlug);
                if (countryCode) {
                    response.headers.set(REQUESTED_COUNTRY_HEADER, countryCode);
                }
            }
        }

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

        // 6. CACHE HEADERS
        if (isCountryJobPage(pathname) || isCountryCategoryPage(pathname)) {
            response.headers.set(
                'Cache-Control',
                'public, s-maxage=120, stale-while-revalidate=60'
            );
        }

        // 7. PERFORMANCE LOGGING
        if (process.env.NODE_ENV === 'development') {
            const endTime = performance.now();
            const duration = (endTime - startTime).toFixed(2);
            console.log(
                `🔍 [Proxy] ${pathname} | Detected: ${detectedCountry} | Effective: ${effectiveCountry} | ${duration}ms`
            );
        }

        return response;
    } catch (error) {
        console.error('❌ [Proxy] Error:', error);

        const fallbackResponse = NextResponse.next();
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
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|css|js|woff|woff2|ttf|eot|ico|xml|json|txt)).*)',
    ],
};

export const runtime = 'edge';
export const preferredRegion = 'auto';
