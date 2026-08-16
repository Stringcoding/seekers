'use server';

import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { COUNTRY_NAME_MAP, DEFAULT_COUNTRY } from '@/lib/constants/countries';
import type { Country } from '@/types/country';

// ============================================================
// TYPES
// ============================================================

export interface TrackCountryEventParams {
    userId?: string;
    sessionId?: string;
    countryCode: string;
    previousCountryCode?: string;
    source: 'ip' | 'cookie' | 'profile' | 'manual' | 'fallback' | 'worldwide';
    action: 'view' | 'select' | 'change' | 'reset' | 'detect';
    pageUrl?: string;
    referrer?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface TrackCountryViewParams {
    userId?: string;
    sessionId?: string;
    countryCode: string;
    pageUrl: string;
    referrer?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface TrackJobViewParams {
    userId?: string;
    sessionId?: string;
    jobId: string;
    jobTitle?: string;
    companyId?: string;
    companyName?: string;
    countryCode: string;
    category?: string;
    isWorldwide?: boolean;
    pageUrl: string;
    referrer?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface TrackApplicationParams {
    userId: string;
    sessionId?: string;
    jobId: string;
    jobTitle?: string;
    companyId?: string;
    companyName?: string;
    countryCode: string;
    category?: string;
    isWorldwide?: boolean;
    applicationType: 'referral' | 'direct' | 'unknown';
    pageUrl: string;
    referrer?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface TrackReferralClickParams {
    userId?: string;
    sessionId?: string;
    jobId: string;
    referralCode: string;
    referrerId?: string;
    countryCode: string;
    pageUrl: string;
    referrer?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
}

export interface CountryAnalyticsResult {
    success: boolean;
    error?: string;
    eventId?: string;
}

// ============================================================
// HELPERS
// ============================================================

/**
 * Get client IP from headers
 */
async function getClientIP(): Promise<string | null> {
    try {
        const headersList = await headers();
        return headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
            headersList.get('x-real-ip') ||
            headersList.get('cf-connecting-ip') ||
            null;
    } catch {
        return null;
    }
}

/**
 * Get user agent from headers
 */
async function getUserAgent(): Promise<string | null> {
    try {
        const headersList = await headers();
        return headersList.get('user-agent') || null;
    } catch {
        return null;
    }
}

/**
 * Get referrer from headers
 */
async function getReferrer(): Promise<string | null> {
    try {
        const headersList = await headers();
        return headersList.get('referer') || null;
    } catch {
        return null;
    }
}

/**
 * Generate a session ID if not provided
 */
function generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get country name safely
 */
function getCountryNameSafe(code: string): string {
    return COUNTRY_NAME_MAP[code] || code || 'Unknown';
}

// ============================================================
// MAIN TRACKING FUNCTIONS
// ============================================================

/**
 * Track a country selection/change event
 */
export async function trackCountryEvent(
    params: TrackCountryEventParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        const [ipAddress, userAgent, referrer] = await Promise.all([
            params.ipAddress ? Promise.resolve(params.ipAddress) : getClientIP(),
            params.userAgent ? Promise.resolve(params.userAgent) : getUserAgent(),
            params.referrer ? Promise.resolve(params.referrer) : getReferrer(),
        ]);

        const sessionId = params.sessionId || generateSessionId();
        const countryName = getCountryNameSafe(params.countryCode);
        const previousCountryName = params.previousCountryCode
            ? getCountryNameSafe(params.previousCountryCode)
            : null;

        const { data, error } = await supabase
            .from('country_analytics')
            .insert({
                user_id: params.userId || null,
                session_id: sessionId,
                country_code: params.countryCode,
                country_name: countryName,
                previous_country_code: params.previousCountryCode || null,
                previous_country_name: previousCountryName,
                source: params.source,
                action: params.action,
                page_url: params.pageUrl || null,
                referrer: referrer,
                user_agent: userAgent,
                ip_address: ipAddress,
                metadata: params.metadata || {},
                created_at: new Date().toISOString(),
            })
            .select('id')
            .single();

        if (error) {
            console.error('Error tracking country event:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
            eventId: data?.id,
        };
    } catch (error) {
        console.error('Error in trackCountryEvent:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a page view with country context
 */
export async function trackCountryView(
    params: TrackCountryViewParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        const [ipAddress, userAgent, referrer] = await Promise.all([
            params.ipAddress ? Promise.resolve(params.ipAddress) : getClientIP(),
            params.userAgent ? Promise.resolve(params.userAgent) : getUserAgent(),
            params.referrer ? Promise.resolve(params.referrer) : getReferrer(),
        ]);

        const sessionId = params.sessionId || generateSessionId();
        const countryName = getCountryNameSafe(params.countryCode);

        const { data, error } = await supabase
            .from('country_page_views')
            .insert({
                user_id: params.userId || null,
                session_id: sessionId,
                country_code: params.countryCode,
                country_name: countryName,
                page_url: params.pageUrl,
                referrer: referrer,
                user_agent: userAgent,
                ip_address: ipAddress,
                metadata: params.metadata || {},
                viewed_at: new Date().toISOString(),
            })
            .select('id')
            .single();

        if (error) {
            console.error('Error tracking country view:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
            eventId: data?.id,
        };
    } catch (error) {
        console.error('Error in trackCountryView:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a job view with country context
 */
export async function trackJobView(
    params: TrackJobViewParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        const [ipAddress, userAgent, referrer] = await Promise.all([
            params.ipAddress ? Promise.resolve(params.ipAddress) : getClientIP(),
            params.userAgent ? Promise.resolve(params.userAgent) : getUserAgent(),
            params.referrer ? Promise.resolve(params.referrer) : getReferrer(),
        ]);

        const sessionId = params.sessionId || generateSessionId();
        const countryName = getCountryNameSafe(params.countryCode);

        const { data, error } = await supabase
            .from('job_views_country')
            .insert({
                user_id: params.userId || null,
                session_id: sessionId,
                job_id: params.jobId,
                job_title: params.jobTitle || null,
                company_id: params.companyId || null,
                company_name: params.companyName || null,
                country_code: params.countryCode,
                country_name: countryName,
                category: params.category || null,
                is_worldwide: params.isWorldwide || false,
                page_url: params.pageUrl,
                referrer: referrer,
                user_agent: userAgent,
                ip_address: ipAddress,
                metadata: params.metadata || {},
                viewed_at: new Date().toISOString(),
            })
            .select('id')
            .single();

        if (error) {
            console.error('Error tracking job view with country:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
            eventId: data?.id,
        };
    } catch (error) {
        console.error('Error in trackJobView:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a job application with country context
 */
export async function trackApplication(
    params: TrackApplicationParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        const [ipAddress, userAgent, referrer] = await Promise.all([
            params.ipAddress ? Promise.resolve(params.ipAddress) : getClientIP(),
            params.userAgent ? Promise.resolve(params.userAgent) : getUserAgent(),
            params.referrer ? Promise.resolve(params.referrer) : getReferrer(),
        ]);

        const sessionId = params.sessionId || generateSessionId();
        const countryName = getCountryNameSafe(params.countryCode);

        const { data, error } = await supabase
            .from('applications_country')
            .insert({
                user_id: params.userId,
                session_id: sessionId,
                job_id: params.jobId,
                job_title: params.jobTitle || null,
                company_id: params.companyId || null,
                company_name: params.companyName || null,
                country_code: params.countryCode,
                country_name: countryName,
                category: params.category || null,
                is_worldwide: params.isWorldwide || false,
                application_type: params.applicationType,
                page_url: params.pageUrl,
                referrer: referrer,
                user_agent: userAgent,
                ip_address: ipAddress,
                metadata: params.metadata || {},
                applied_at: new Date().toISOString(),
            })
            .select('id')
            .single();

        if (error) {
            console.error('Error tracking application with country:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
            eventId: data?.id,
        };
    } catch (error) {
        console.error('Error in trackApplication:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a referral click with country context
 */
export async function trackReferralClick(
    params: TrackReferralClickParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        const [ipAddress, userAgent, referrer] = await Promise.all([
            params.ipAddress ? Promise.resolve(params.ipAddress) : getClientIP(),
            params.userAgent ? Promise.resolve(params.userAgent) : getUserAgent(),
            params.referrer ? Promise.resolve(params.referrer) : getReferrer(),
        ]);

        const sessionId = params.sessionId || generateSessionId();
        const countryName = getCountryNameSafe(params.countryCode);

        const { data, error } = await supabase
            .from('referral_clicks_country')
            .insert({
                user_id: params.userId || null,
                session_id: sessionId,
                job_id: params.jobId,
                referral_code: params.referralCode,
                referrer_id: params.referrerId || null,
                country_code: params.countryCode,
                country_name: countryName,
                page_url: params.pageUrl,
                referrer: referrer,
                user_agent: userAgent,
                ip_address: ipAddress,
                metadata: params.metadata || {},
                clicked_at: new Date().toISOString(),
            })
            .select('id')
            .single();

        if (error) {
            console.error('Error tracking referral click with country:', error);
            return {
                success: false,
                error: error.message,
            };
        }

        return {
            success: true,
            eventId: data?.id,
        };
    } catch (error) {
        console.error('Error in trackReferralClick:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

// ============================================================
// AGGREGATION & ANALYTICS FUNCTIONS
// ============================================================

/**
 * Get country analytics summary
 */
export async function getCountryAnalyticsSummary(
    countryCode: string,
    startDate?: string,
    endDate?: string
): Promise<{
    totalViews: number;
    totalJobViews: number;
    totalApplications: number;
    totalReferralClicks: number;
    uniqueUsers: number;
    uniqueSessions: number;
    viewsBySource: Record<string, number>;
    viewsByAction: Record<string, number>;
} | null> {
    try {
        const supabase = await createClient();

        let eventsQuery = supabase
            .from('country_analytics')
            .select('*', { count: 'exact' })
            .eq('country_code', countryCode);

        if (startDate) {
            eventsQuery = eventsQuery.gte('created_at', startDate);
        }
        if (endDate) {
            eventsQuery = eventsQuery.lte('created_at', endDate);
        }

        const { data: events, error: eventsError } = await eventsQuery;

        if (eventsError) {
            console.error('Error fetching country analytics:', eventsError);
            return null;
        }

        let jobViewsQuery = supabase
            .from('job_views_country')
            .select('*', { count: 'exact' })
            .eq('country_code', countryCode);

        if (startDate) {
            jobViewsQuery = jobViewsQuery.gte('viewed_at', startDate);
        }
        if (endDate) {
            jobViewsQuery = jobViewsQuery.lte('viewed_at', endDate);
        }

        const { data: jobViews, error: jobViewsError } = await jobViewsQuery;

        if (jobViewsError) {
            console.error('Error fetching job views:', jobViewsError);
            return null;
        }

        let appsQuery = supabase
            .from('applications_country')
            .select('*', { count: 'exact' })
            .eq('country_code', countryCode);

        if (startDate) {
            appsQuery = appsQuery.gte('applied_at', startDate);
        }
        if (endDate) {
            appsQuery = appsQuery.lte('applied_at', endDate);
        }

        const { data: applications, error: appsError } = await appsQuery;

        if (appsError) {
            console.error('Error fetching applications:', appsError);
            return null;
        }

        let referralQuery = supabase
            .from('referral_clicks_country')
            .select('*', { count: 'exact' })
            .eq('country_code', countryCode);

        if (startDate) {
            referralQuery = referralQuery.gte('clicked_at', startDate);
        }
        if (endDate) {
            referralQuery = referralQuery.lte('clicked_at', endDate);
        }

        const { data: referralClicks, error: referralError } = await referralQuery;

        if (referralError) {
            console.error('Error fetching referral clicks:', referralError);
            return null;
        }

        const uniqueUsers = new Set([
            ...(events || []).map(e => e.user_id).filter(Boolean),
            ...(jobViews || []).map(j => j.user_id).filter(Boolean),
            ...(applications || []).map(a => a.user_id).filter(Boolean),
            ...(referralClicks || []).map(r => r.user_id).filter(Boolean),
        ]);

        const uniqueSessions = new Set([
            ...(events || []).map(e => e.session_id).filter(Boolean),
            ...(jobViews || []).map(j => j.session_id).filter(Boolean),
            ...(applications || []).map(a => a.session_id).filter(Boolean),
            ...(referralClicks || []).map(r => r.session_id).filter(Boolean),
        ]);

        const viewsBySource: Record<string, number> = {};
        const viewsByAction: Record<string, number> = {};

        (events || []).forEach((event) => {
            if (event.source) {
                viewsBySource[event.source] = (viewsBySource[event.source] || 0) + 1;
            }
            if (event.action) {
                viewsByAction[event.action] = (viewsByAction[event.action] || 0) + 1;
            }
        });

        return {
            totalViews: events?.length || 0,
            totalJobViews: jobViews?.length || 0,
            totalApplications: applications?.length || 0,
            totalReferralClicks: referralClicks?.length || 0,
            uniqueUsers: uniqueUsers.size,
            uniqueSessions: uniqueSessions.size,
            viewsBySource,
            viewsByAction,
        };
    } catch (error) {
        console.error('Error in getCountryAnalyticsSummary:', error);
        return null;
    }
}

/**
 * Get popular countries by views
 */
export async function getPopularCountriesByViews(
    limit: number = 10,
    days: number = 30
): Promise<{
    countryCode: string;
    countryName: string;
    totalViews: number;
    totalJobViews: number;
    totalApplications: number;
}[]> {
    try {
        const supabase = await createClient();

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const { data: views, error: viewsError } = await supabase
            .from('country_page_views')
            .select('country_code, country_name')
            .gte('viewed_at', startDate.toISOString());

        if (viewsError) {
            console.error('Error fetching country views:', viewsError);
            return [];
        }

        const { data: jobViews, error: jobViewsError } = await supabase
            .from('job_views_country')
            .select('country_code, country_name')
            .gte('viewed_at', startDate.toISOString());

        if (jobViewsError) {
            console.error('Error fetching job views:', jobViewsError);
            return [];
        }

        const { data: applications, error: appsError } = await supabase
            .from('applications_country')
            .select('country_code, country_name')
            .gte('applied_at', startDate.toISOString());

        if (appsError) {
            console.error('Error fetching applications:', appsError);
            return [];
        }

        const countryStats: Record<string, {
            countryCode: string;
            countryName: string;
            totalViews: number;
            totalJobViews: number;
            totalApplications: number;
        }> = {};

        (views || []).forEach((view) => {
            if (!countryStats[view.country_code]) {
                countryStats[view.country_code] = {
                    countryCode: view.country_code,
                    countryName: view.country_name || view.country_code,
                    totalViews: 0,
                    totalJobViews: 0,
                    totalApplications: 0,
                };
            }
            countryStats[view.country_code].totalViews += 1;
        });

        (jobViews || []).forEach((view) => {
            if (!countryStats[view.country_code]) {
                countryStats[view.country_code] = {
                    countryCode: view.country_code,
                    countryName: view.country_name || view.country_code,
                    totalViews: 0,
                    totalJobViews: 0,
                    totalApplications: 0,
                };
            }
            countryStats[view.country_code].totalJobViews += 1;
        });

        (applications || []).forEach((app) => {
            if (!countryStats[app.country_code]) {
                countryStats[app.country_code] = {
                    countryCode: app.country_code,
                    countryName: app.country_name || app.country_code,
                    totalViews: 0,
                    totalJobViews: 0,
                    totalApplications: 0,
                };
            }
            countryStats[app.country_code].totalApplications += 1;
        });

        return Object.values(countryStats)
            .sort((a, b) => b.totalViews - a.totalViews)
            .slice(0, limit);
    } catch (error) {
        console.error('Error in getPopularCountriesByViews:', error);
        return [];
    }
}

// ============================================================
// EXPORTS - Named exports for all functions
// ============================================================

// At the bottom of track-country.ts, ensure you have:
export {
  trackCountryEvent,
  trackCountryView,
  trackJobView,
  trackApplication,
  trackReferralClick,
  getCountryAnalyticsSummary,
  getPopularCountriesByViews,
};