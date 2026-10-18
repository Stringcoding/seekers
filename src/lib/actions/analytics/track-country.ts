'use server';

import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { COUNTRY_NAME_MAP } from '@/lib/constants/countries';


// ============================================================
// TYPES
// ============================================================

export interface TrackCountryEventParams {
  userId?: string;
  sessionId?: string;
  countryCode: string;
  previousCountryCode?: string;
  source:
    | 'ip'
    | 'cookie'
    | 'profile'
    | 'manual'
    | 'fallback'
    | 'worldwide';
  action: 'view' | 'select' | 'change' | 'reset' | 'detect';
  pageUrl?: string;
  referrer?: string;
  userAgent?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}

export interface TrackCountryViewParams {
  userId?: string;
  sessionId?: string;
  countryCode: string;
  pageUrl: string;
  referrer?: string;
  userAgent?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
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
  metadata?: Record<string, unknown>;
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
  metadata?: Record<string, unknown>;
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
  metadata?: Record<string, unknown>;
}

export interface CountryAnalyticsResult {
  success: boolean;
  error?: string;
  eventId?: string;
}

// ============================================================
// HELPERS
// ============================================================

async function getRequestHeaders() {
  try {
    return await headers();
  } catch {
    return null;
  }
}

/**
 * Get client IP safely.
 */
async function getClientIP(): Promise<string | null> {
  try {
    const headersList = await getRequestHeaders();

    if (!headersList) {
      return null;
    }

    const forwardedFor = headersList.get('x-forwarded-for');

    if (forwardedFor) {
      return forwardedFor.split(',')[0]?.trim() || null;
    }

    return (
      headersList.get('x-real-ip') ||
      headersList.get('cf-connecting-ip') ||
      null
    );
  } catch {
    return null;
  }
}

/**
 * Get user agent safely.
 */
async function getUserAgent(): Promise<string | null> {
  try {
    const headersList = await getRequestHeaders();
    return headersList?.get('user-agent') || null;
  } catch {
    return null;
  }
}

/**
 * Get referrer safely.
 */
async function getReferrer(): Promise<string | null> {
  try {
    const headersList = await getRequestHeaders();
    return headersList?.get('referer') || null;
  } catch {
    return null;
  }
}

/**
 * Generate a temporary session ID.
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 11)}`;
}

/**
 * Get country name safely.
 */
function getCountryNameSafe(code: string): string {
  const normalizedCode = code.toUpperCase();

  return COUNTRY_NAME_MAP[normalizedCode] || normalizedCode || 'Unknown';
}

/**
 * Resolve request metadata.
 */
async function resolveRequestMetadata(params: {
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
}) {
  const [ipAddress, userAgent, referrer] = await Promise.all([
    params.ipAddress
      ? Promise.resolve(params.ipAddress)
      : getClientIP(),

    params.userAgent
      ? Promise.resolve(params.userAgent)
      : getUserAgent(),

    params.referrer
      ? Promise.resolve(params.referrer)
      : getReferrer(),
  ]);

  return {
    ipAddress,
    userAgent,
    referrer,
  };
}

// ============================================================
// COUNTRY EVENT TRACKING
// ============================================================

/**
 * Track country selection/change/detection events.
 */
export async function trackCountryEvent(
  params: TrackCountryEventParams,
): Promise<CountryAnalyticsResult> {
  try {
    const supabase = await createClient();

    const metadata = await resolveRequestMetadata(params);

    const sessionId =
      params.sessionId || generateSessionId();

    const countryCode = params.countryCode.toUpperCase();

    const countryName =
      getCountryNameSafe(countryCode);

    const previousCountryName =
      params.previousCountryCode
        ? getCountryNameSafe(params.previousCountryCode)
        : null;

    const { data, error } = await supabase
      .from('country_analytics')
      .insert({
        user_id: params.userId || null,
        session_id: sessionId,

        country_code: countryCode,
        country_name: countryName,

        previous_country_code:
          params.previousCountryCode || null,

        previous_country_name:
          previousCountryName,

        source: params.source,
        action: params.action,

        page_url:
          params.pageUrl || null,

        referrer:
          metadata.referrer,

        user_agent:
          metadata.userAgent,

        ip_address:
          metadata.ipAddress,

        metadata:
          params.metadata || {},

        created_at:
          new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      console.error(
        'Error tracking country event:',
        error,
      );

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
    console.error(
      'Error in trackCountryEvent:',
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unknown error',
    };
  }
}

// ============================================================
// COUNTRY PAGE VIEW
// ============================================================

/**
 * Track a page view with country context.
 */
export async function trackCountryView(
  params: TrackCountryViewParams,
): Promise<CountryAnalyticsResult> {
  try {
    const supabase = await createClient();

    const metadata = await resolveRequestMetadata(params);

    const sessionId =
      params.sessionId || generateSessionId();

    const countryCode =
      params.countryCode.toUpperCase();

    const countryName =
      getCountryNameSafe(countryCode);

    const { data, error } = await supabase
      .from('country_page_views')
      .insert({
        user_id: params.userId || null,
        session_id: sessionId,

        country_code: countryCode,
        country_name: countryName,

        page_url: params.pageUrl,

        referrer:
          metadata.referrer,

        user_agent:
          metadata.userAgent,

        ip_address:
          metadata.ipAddress,

        metadata:
          params.metadata || {},

        viewed_at:
          new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      console.error(
        'Error tracking country view:',
        error,
      );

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
    console.error(
      'Error in trackCountryView:',
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unknown error',
    };
  }
}

// ============================================================
// JOB VIEW
// ============================================================

/**
 * Track a job view with country context.
 */
export async function trackJobView(
  params: TrackJobViewParams,
): Promise<CountryAnalyticsResult> {
  try {
    const supabase = await createClient();

    const metadata = await resolveRequestMetadata(params);

    const sessionId =
      params.sessionId || generateSessionId();

    const countryCode =
      params.countryCode.toUpperCase();

    const countryName =
      getCountryNameSafe(countryCode);

    const { data, error } = await supabase
      .from('job_views_country')
      .insert({
        user_id: params.userId || null,
        session_id: sessionId,

        job_id: params.jobId,
        job_title: params.jobTitle || null,

        company_id:
          params.companyId || null,

        company_name:
          params.companyName || null,

        country_code: countryCode,
        country_name: countryName,

        category:
          params.category || null,

        is_worldwide:
          params.isWorldwide ?? false,

        page_url:
          params.pageUrl,

        referrer:
          metadata.referrer,

        user_agent:
          metadata.userAgent,

        ip_address:
          metadata.ipAddress,

        metadata:
          params.metadata || {},

        viewed_at:
          new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      console.error(
        'Error tracking job view:',
        error,
      );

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
    console.error(
      'Error in trackJobView:',
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unknown error',
    };
  }
}

// ============================================================
// APPLICATION
// ============================================================

/**
 * Track a job application with country context.
 */
export async function trackApplication(
  params: TrackApplicationParams,
): Promise<CountryAnalyticsResult> {
  try {
    const supabase = await createClient();

    const metadata = await resolveRequestMetadata(params);

    const sessionId =
      params.sessionId || generateSessionId();

    const countryCode =
      params.countryCode.toUpperCase();

    const countryName =
      getCountryNameSafe(countryCode);

    const { data, error } = await supabase
      .from('applications_country')
      .insert({
        user_id: params.userId,

        session_id: sessionId,

        job_id: params.jobId,

        job_title:
          params.jobTitle || null,

        company_id:
          params.companyId || null,

        company_name:
          params.companyName || null,

        country_code: countryCode,
        country_name: countryName,

        category:
          params.category || null,

        is_worldwide:
          params.isWorldwide ?? false,

        application_type:
          params.applicationType,

        page_url:
          params.pageUrl,

        referrer:
          metadata.referrer,

        user_agent:
          metadata.userAgent,

        ip_address:
          metadata.ipAddress,

        metadata:
          params.metadata || {},

        applied_at:
          new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      console.error(
        'Error tracking application:',
        error,
      );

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
    console.error(
      'Error in trackApplication:',
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unknown error',
    };
  }
}

// ============================================================
// REFERRAL CLICK
// ============================================================

/**
 * Track a referral click with country context.
 */
export async function trackReferralClick(
  params: TrackReferralClickParams,
): Promise<CountryAnalyticsResult> {
  try {
    const supabase = await createClient();

    const metadata = await resolveRequestMetadata(params);

    const sessionId =
      params.sessionId || generateSessionId();

    const countryCode =
      params.countryCode.toUpperCase();

    const countryName =
      getCountryNameSafe(countryCode);

    const { data, error } = await supabase
      .from('referral_clicks_country')
      .insert({
        user_id:
          params.userId || null,

        session_id:
          sessionId,

        job_id:
          params.jobId,

        referral_code:
          params.referralCode,

        referrer_id:
          params.referrerId || null,

        country_code:
          countryCode,

        country_name:
          countryName,

        page_url:
          params.pageUrl,

        referrer:
          metadata.referrer,

        user_agent:
          metadata.userAgent,

        ip_address:
          metadata.ipAddress,

        metadata:
          params.metadata || {},

        clicked_at:
          new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) {
      console.error(
        'Error tracking referral click:',
        error,
      );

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
    console.error(
      'Error in trackReferralClick:',
      error,
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unknown error',
    };
  }
}

// ============================================================
// COUNTRY ANALYTICS SUMMARY
// ============================================================

export async function getCountryAnalyticsSummary(
  countryCode: string,
  startDate?: string,
  endDate?: string,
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

    const normalizedCode =
      countryCode.toUpperCase();

    let eventsQuery = supabase
      .from('country_analytics')
      .select('*')
      .eq('country_code', normalizedCode);

    if (startDate) {
      eventsQuery =
        eventsQuery.gte(
          'created_at',
          startDate,
        );
    }

    if (endDate) {
      eventsQuery =
        eventsQuery.lte(
          'created_at',
          endDate,
        );
    }

    const {
      data: events,
      error: eventsError,
    } = await eventsQuery;

    if (eventsError) {
      console.error(
        'Error fetching country analytics:',
        eventsError,
      );

      return null;
    }

    let jobViewsQuery = supabase
      .from('job_views_country')
      .select('*')
      .eq('country_code', normalizedCode);

    if (startDate) {
      jobViewsQuery =
        jobViewsQuery.gte(
          'viewed_at',
          startDate,
        );
    }

    if (endDate) {
      jobViewsQuery =
        jobViewsQuery.lte(
          'viewed_at',
          endDate,
        );
    }

    const {
      data: jobViews,
      error: jobViewsError,
    } = await jobViewsQuery;

    if (jobViewsError) {
      console.error(
        'Error fetching job views:',
        jobViewsError,
      );

      return null;
    }

    let appsQuery = supabase
      .from('applications_country')
      .select('*')
      .eq('country_code', normalizedCode);

    if (startDate) {
      appsQuery =
        appsQuery.gte(
          'applied_at',
          startDate,
        );
    }

    if (endDate) {
      appsQuery =
        appsQuery.lte(
          'applied_at',
          endDate,
        );
    }

    const {
      data: applications,
      error: appsError,
    } = await appsQuery;

    if (appsError) {
      console.error(
        'Error fetching applications:',
        appsError,
      );

      return null;
    }

    let referralQuery = supabase
      .from('referral_clicks_country')
      .select('*')
      .eq('country_code', normalizedCode);

    if (startDate) {
      referralQuery =
        referralQuery.gte(
          'clicked_at',
          startDate,
        );
    }

    if (endDate) {
      referralQuery =
        referralQuery.lte(
          'clicked_at',
          endDate,
        );
    }

    const {
      data: referralClicks,
      error: referralError,
    } = await referralQuery;

    if (referralError) {
      console.error(
        'Error fetching referral clicks:',
        referralError,
      );

      return null;
    }

    const uniqueUsers =
      new Set<string>();

    const uniqueSessions =
      new Set<string>();

    for (const item of [
      ...(events || []),
      ...(jobViews || []),
      ...(applications || []),
      ...(referralClicks || []),
    ]) {
      if (
        typeof item.user_id === 'string' &&
        item.user_id
      ) {
        uniqueUsers.add(item.user_id);
      }

      if (
        typeof item.session_id === 'string' &&
        item.session_id
      ) {
        uniqueSessions.add(
          item.session_id,
        );
      }
    }

    const viewsBySource:
      Record<string, number> = {};

    const viewsByAction:
      Record<string, number> = {};

    for (const event of events || []) {
      if (event.source) {
        viewsBySource[event.source] =
          (viewsBySource[event.source] || 0) + 1;
      }

      if (event.action) {
        viewsByAction[event.action] =
          (viewsByAction[event.action] || 0) + 1;
      }
    }

    return {
      totalViews:
        events?.length || 0,

      totalJobViews:
        jobViews?.length || 0,

      totalApplications:
        applications?.length || 0,

      totalReferralClicks:
        referralClicks?.length || 0,

      uniqueUsers:
        uniqueUsers.size,

      uniqueSessions:
        uniqueSessions.size,

      viewsBySource,
      viewsByAction,
    };
  } catch (error) {
    console.error(
      'Error in getCountryAnalyticsSummary:',
      error,
    );

    return null;
  }
}

// ============================================================
// POPULAR COUNTRIES
// ============================================================

export async function getPopularCountriesByViews(
  limit = 10,
  days = 30,
): Promise<
  {
    countryCode: string;
    countryName: string;
    totalViews: number;
    totalJobViews: number;
    totalApplications: number;
  }[]
> {
  try {
    const supabase = await createClient();

    const startDate = new Date();

    startDate.setDate(
      startDate.getDate() - days,
    );

    const startDateISO =
      startDate.toISOString();

    const [
      viewsResult,
      jobViewsResult,
      applicationsResult,
    ] = await Promise.all([
      supabase
        .from('country_page_views')
        .select(
          'country_code, country_name',
        )
        .gte(
          'viewed_at',
          startDateISO,
        ),

      supabase
        .from('job_views_country')
        .select(
          'country_code, country_name',
        )
        .gte(
          'viewed_at',
          startDateISO,
        ),

      supabase
        .from('applications_country')
        .select(
          'country_code, country_name',
        )
        .gte(
          'applied_at',
          startDateISO,
        ),
    ]);

    if (viewsResult.error) {
      console.error(
        'Error fetching country views:',
        viewsResult.error,
      );

      return [];
    }

    if (jobViewsResult.error) {
      console.error(
        'Error fetching job views:',
        jobViewsResult.error,
      );

      return [];
    }

    if (applicationsResult.error) {
      console.error(
        'Error fetching applications:',
        applicationsResult.error,
      );

      return [];
    }

    const countryStats: Record<
      string,
      {
        countryCode: string;
        countryName: string;
        totalViews: number;
        totalJobViews: number;
        totalApplications: number;
      }
    > = {};

    const ensureCountry = (
      countryCode: string,
      countryName?: string | null,
    ) => {
      if (!countryStats[countryCode]) {
        countryStats[countryCode] = {
          countryCode,
          countryName:
            countryName ||
            getCountryNameSafe(
              countryCode,
            ),

          totalViews: 0,
          totalJobViews: 0,
          totalApplications: 0,
        };
      }

      return countryStats[countryCode];
    };

    for (const view of viewsResult.data || []) {
      const stats = ensureCountry(
        view.country_code,
        view.country_name,
      );

      stats.totalViews += 1;
    }

    for (const view of jobViewsResult.data || []) {
      const stats = ensureCountry(
        view.country_code,
        view.country_name,
      );

      stats.totalJobViews += 1;
    }

    for (const application of applicationsResult.data || []) {
      const stats = ensureCountry(
        application.country_code,
        application.country_name,
      );

      stats.totalApplications += 1;
    }

    return Object.values(countryStats)
      .sort(
        (a, b) =>
          b.totalViews - a.totalViews,
      )
      .slice(0, Math.max(0, limit));
  } catch (error) {
    console.error(
      'Error in getPopularCountriesByViews:',
      error,
    );

    return [];
  }
}
