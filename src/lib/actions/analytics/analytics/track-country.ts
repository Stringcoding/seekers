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
 * 
 * @example
 * await trackCountryEvent({
 *   userId: 'user-123',
 *   countryCode: 'NG',
 *   source: 'manual',
 *   action: 'select',
 *   pageUrl: '/jobs/nigeria',
 * })
 */
export async function trackCountryEvent(
    params: TrackCountryEventParams
): Promise<CountryAnalyticsResult> {
    try {
        const supabase = await createClient();

        // Get request data if not provided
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

        // Insert analytics event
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
            console.error('❌ Error tracking country event:', error);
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
        console.error('❌ Error in trackCountryEvent:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a page view with country context
 * 
 * @example
 * await trackCountryView({
 *   userId: 'user-123',
 *   countryCode: 'NG',
 *   pageUrl: '/jobs/nigeria',
 * })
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
            console.error('❌ Error tracking country view:', error);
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
        console.error('❌ Error in trackCountryView:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a job view with country context
 * 
 * @example
 * await trackJobView({
 *   userId: 'user-123',
 *   jobId: 'job-456',
 *   jobTitle: 'AI Content Writer',
 *   countryCode: 'NG',
 *   pageUrl: '/jobs/ai-content-writer',
 * })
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

        // Insert job view with country context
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
            console.error('❌ Error tracking job view with country:', error);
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
        console.error('❌ Error in trackJobView:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a job application with country context
 * 
 * @example
 * await trackApplication({
 *   userId: 'user-123',
 *   jobId: 'job-456',
 *   jobTitle: 'AI Content Writer',
 *   countryCode: 'NG',
 *   applicationType: 'referral',
 *   pageUrl: '/jobs/ai-content-writer',
 * })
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

        // Insert application with country context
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
            console.error('❌ Error tracking application with country:', error);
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
        console.error('❌ Error in trackApplication:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Track a referral click with country context
 * 
 * @example
 * await trackReferralClick({
 *   userId: 'user-123',
 *   jobId: 'job-456',
 *   referralCode: 'REF123',
 *   countryCode: 'NG',
 *   pageUrl: '/jobs/ai-content-writer',
 * })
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

        // Insert referral click with country context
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
            console.error('❌ Error tracking referral click with country:', error);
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
        console.error('❌ Error in trackReferralClick:', error);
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
 * 
 * @example
 * const stats = await getCountryAnalyticsSummary('NG', '2024-01-01', '2024-01-31');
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

        // Build date filters
        const dateFilter: Record<string, any> = {};
        if (startDate) {
            dateFilter.gte = startDate;
        }
        if (endDate) {
            dateFilter.lte = endDate;
        }

        // Get country events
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
            console.error('❌ Error fetching country analytics:', eventsError);
            return null;
        }

        // Get job views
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
            console.error('❌ Error fetching job views:', jobViewsError);
            return null;
        }

        // Get applications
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
            console.error('❌ Error fetching applications:', appsError);
            return null;
        }

        // Get referral clicks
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
            console.error('❌ Error fetching referral clicks:', referralError);
            return null;
        }

        // Calculate unique users and sessions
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

        // Aggregate by source and action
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
        console.error('❌ Error in getCountryAnalyticsSummary:', error);
        return null;
    }
}

/**
 * Get popular countries by views
 * 
 * @example
 * const popular = await getPopularCountries(10);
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

        // Get country views aggregated
        const { data: views, error: viewsError } = await supabase
            .from('country_page_views')
            .select('country_code, country_name')
            .gte('viewed_at', startDate.toISOString());

        if (viewsError) {
            console.error('❌ Error fetching country views:', viewsError);
            return [];
        }

        // Get job views aggregated
        const { data: jobViews, error: jobViewsError } = await supabase
            .from('job_views_country')
            .select('country_code, country_name')
            .gte('viewed_at', startDate.toISOString());

        if (jobViewsError) {
            console.error('❌ Error fetching job views:', jobViewsError);
            return [];
        }

        // Get applications aggregated
        const { data: applications, error: appsError } = await supabase
            .from('applications_country')
            .select('country_code, country_name')
            .gte('applied_at', startDate.toISOString());

        if (appsError) {
            console.error('❌ Error fetching applications:', appsError);
            return [];
        }

        // Aggregate by country
        const countryStats: Record<string, {
            countryCode: string;
            countryName: string;
            totalViews: number;
            totalJobViews: number;
            totalApplications: number;
        }> = {};

        // Process page views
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

        // Process job views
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

        // Process applications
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

        // Sort by total views and limit
        return Object.values(countryStats)
            .sort((a, b) => b.totalViews - a.totalViews)
            .slice(0, limit);
    } catch (error) {
        console.error('❌ Error in getPopularCountriesByViews:', error);
        return [];
    }
}

// ============================================================
// DATABASE MIGRATION SQL
// ============================================================

/*
-- Run this SQL in Supabase to create the analytics tables

-- Country Analytics Events
CREATE TABLE IF NOT EXISTS country_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  country_code CHAR(2) NOT NULL,
  country_name TEXT NOT NULL,
  previous_country_code CHAR(2),
  previous_country_name TEXT,
  source TEXT NOT NULL CHECK (source IN ('ip', 'cookie', 'profile', 'manual', 'fallback', 'worldwide')),
  action TEXT NOT NULL CHECK (action IN ('view', 'select', 'change', 'reset', 'detect')),
  page_url TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Country Page Views
CREATE TABLE IF NOT EXISTS country_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  country_code CHAR(2) NOT NULL,
  country_name TEXT NOT NULL,
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  metadata JSONB DEFAULT '{}',
  viewed_at TIMESTAMPTZ DEFAULT now()
);

-- Job Views with Country Context
CREATE TABLE IF NOT EXISTS job_views_country (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  job_title TEXT,
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  company_name TEXT,
  country_code CHAR(2) NOT NULL,
  country_name TEXT NOT NULL,
  category TEXT,
  is_worldwide BOOLEAN DEFAULT false,
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  metadata JSONB DEFAULT '{}',
  viewed_at TIMESTAMPTZ DEFAULT now()
);

-- Applications with Country Context
CREATE TABLE IF NOT EXISTS applications_country (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  job_title TEXT,
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  company_name TEXT,
  country_code CHAR(2) NOT NULL,
  country_name TEXT NOT NULL,
  category TEXT,
  is_worldwide BOOLEAN DEFAULT false,
  application_type TEXT NOT NULL CHECK (application_type IN ('referral', 'direct', 'unknown')),
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  metadata JSONB DEFAULT '{}',
  applied_at TIMESTAMPTZ DEFAULT now()
);

-- Referral Clicks with Country Context
CREATE TABLE IF NOT EXISTS referral_clicks_country (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  referral_code TEXT NOT NULL,
  referrer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  country_code CHAR(2) NOT NULL,
  country_name TEXT NOT NULL,
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  metadata JSONB DEFAULT '{}',
  clicked_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_country_analytics_country ON country_analytics (country_code, created_at);
CREATE INDEX idx_country_analytics_user ON country_analytics (user_id);
CREATE INDEX idx_country_analytics_session ON country_analytics (session_id);
CREATE INDEX idx_country_analytics_action ON country_analytics (action);

CREATE INDEX idx_country_page_views_country ON country_page_views (country_code, viewed_at);
CREATE INDEX idx_country_page_views_user ON country_page_views (user_id);
CREATE INDEX idx_country_page_views_session ON country_page_views (session_id);

CREATE INDEX idx_job_views_country_country ON job_views_country (country_code, viewed_at);
CREATE INDEX idx_job_views_country_job ON job_views_country (job_id);
CREATE INDEX idx_job_views_country_user ON job_views_country (user_id);

CREATE INDEX idx_applications_country_country ON applications_country (country_code, applied_at);
CREATE INDEX idx_applications_country_job ON applications_country (job_id);
CREATE INDEX idx_applications_country_user ON applications_country (user_id);

CREATE INDEX idx_referral_clicks_country_country ON referral_clicks_country (country_code, clicked_at);
CREATE INDEX idx_referral_clicks_country_code ON referral_clicks_country (referral_code);
CREATE INDEX idx_referral_clicks_country_user ON referral_clicks_country (user_id);
*/

// ============================================================
// EXPORTS
// ============================================================

export default {
    trackCountryEvent,
    trackCountryView,
    trackJobView,
    trackApplication,
    trackReferralClick,
    getCountryAnalyticsSummary,
    getPopularCountriesByViews,
};