// src/lib/analytics/ga4.ts
import 'server-only';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

function getAnalyticsClient() {
  const clientEmail = process.env.GA4_CLIENT_EMAIL;
  
  // Clean the private key to ensure Vercel didn't mess up the formatting
  let privateKey = process.env.GA4_PRIVATE_KEY || '';
  privateKey = privateKey.replace(/\\n/g, '\n'); // Convert literal \n to real newlines
  privateKey = privateKey.replace(/"/g, ''); // Strip any accidental quotes
  privateKey = privateKey.trim(); // Remove trailing spaces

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

export async function fetchGA4Overview(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    metrics: [
      { name: 'activeUsers' },
      { name: 'sessions' },
      { name: 'screenPageViews' },
      { name: 'engagementRate' },
      { name: 'averageSessionDuration' },
    ],
  });

  const row = response.rows?.[0];
  return {
    activeUsers: parseInt(row?.metricValues?.[0].value || '0', 10),
    sessions: parseInt(row?.metricValues?.[1].value || '0', 10),
    screenPageViews: parseInt(row?.metricValues?.[2].value || '0', 10),
    engagementRate: parseFloat(row?.metricValues?.[3].value || '0'),
    averageSessionDuration: parseFloat(row?.metricValues?.[4].value || '0'),
  };
}

export async function fetchGA4TopPages(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'pagePath' }],
    metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 10,
  });

  return (response.rows || []).map((row) => ({
    path: row.dimensionValues?.[0].value || '/',
    views: parseInt(row.metricValues?.[0].value || '0', 10),
    users: parseInt(row.metricValues?.[1].value || '0', 10),
  }));
}

export async function fetchGA4Events(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: {
      filter: {
        fieldName: 'eventName',
        inListFilter: {
          values: ['click_apply', 'sign_up', 'enrollment_success'],
        },
      },
    },
  });

  const events: Record<string, number> = {
    click_apply: 0,
    sign_up: 0,
    enrollment_success: 0,
  };

  (response.rows || []).forEach((row) => {
    const name = row.dimensionValues?.[0].value || '';
    const count = parseInt(row.metricValues?.[0].value || '0', 10);
    if (name in events) events[name] = count;
  });

  return events;
}

export async function fetchGA4TimeSeries(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
    orderBys: [{ dimension: { dimensionName: 'date' } }],
  });

  return (response.rows || []).map((row) => {
    const dateStr = row.dimensionValues?.[0].value || '';
    const formattedDate = dateStr.length === 8
      ? new Date(`${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : dateStr;

    return {
      date: formattedDate,
      users: parseInt(row.metricValues?.[0].value || '0', 10),
      sessions: parseInt(row.metricValues?.[1].value || '0', 10),
    };
  });
}

export async function fetchGA4Acquisition(days: number = 30) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) throw new Error('Missing GA4_PROPERTY_ID');

  const client = getAnalyticsClient();
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'sessionDefaultChannelGroup' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 5,
  });

  return (response.rows || []).map((row) => ({
    channel: row.dimensionValues?.[0].value || 'Unassigned',
    sessions: parseInt(row.metricValues?.[0].value || '0', 10),
  }));
}
