// src/lib/analytics/ga4.ts
import 'server-only';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

// Initialize the client using the environment variables
function getAnalyticsClient() {
  const clientEmail = process.env.GA4_CLIENT_EMAIL;
  // Replace newlines in the private key (Vercel sometimes strips them)
  const privateKey = process.env.GA4_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) {
    throw new Error('Missing GA4 credentials in environment variables.');
  }

  return new BetaAnalyticsDataClient({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
  });
}

export interface GA4OverviewMetrics {
  activeUsers: number;
  totalUsers: number;
  sessions: number;
  screenPageViews: number;
  engagementRate: number;
  averageSessionDuration: number;
}

export interface GA4PageMetric {
  path: string;
  views: number;
  users: number;
}

// ------------------------------------------------------------
// 1. Fetch Overview Metrics
// ------------------------------------------------------------
export async function fetchGA4Overview(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    metrics: [
      { name: 'activeUsers' },
      { name: 'totalUsers' },
      { name: 'sessions' },
      { name: 'screenPageViews' },
      { name: 'engagementRate' },
      { name: 'averageSessionDuration' },
    ],
  });

  const row = response.rows?.[0];
  if (!row) {
    return {
      activeUsers: 0,
      totalUsers: 0,
      sessions: 0,
      screenPageViews: 0,
      engagementRate: 0,
      averageSessionDuration: 0,
    };
  }

  // GA4 returns all metrics as strings, so we parse them
  return {
    activeUsers: parseInt(row.metricValues?.[0].value || '0', 10),
    totalUsers: parseInt(row.metricValues?.[1].value || '0', 10),
    sessions: parseInt(row.metricValues?.[2].value || '0', 10),
    screenPageViews: parseInt(row.metricValues?.[3].value || '0', 10),
    engagementRate: parseFloat(row.metricValues?.[4].value || '0'),
    averageSessionDuration: parseFloat(row.metricValues?.[5].value || '0'),
  };
}

// ------------------------------------------------------------
// 2. Fetch Top Pages
// ------------------------------------------------------------
export async function fetchGA4TopPages(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'pagePath' }],
    metrics: [
      { name: 'screenPageViews' },
      { name: 'activeUsers' },
    ],
    orderBys: [
      { metric: { metricName: 'screenPageViews' }, desc: true },
    ],
    limit: 10,
  });

  return (response.rows || []).map((row) => ({
    path: row.dimensionValues?.[0].value || '/',
    views: parseInt(row.metricValues?.[0].value || '0', 10),
    users: parseInt(row.metricValues?.[1].value || '0', 10),
  }));
}
