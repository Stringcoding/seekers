// src/lib/analytics/ga4.ts
import 'server-only';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

function getAnalyticsClient() {
  let clientEmail = process.env.GA4_CLIENT_EMAIL;
  let privateKey = '';
  
  // 🟢 Decode the base64 key 
  if (process.env.GA4_PRIVATE_KEY_BASE64) {
    try {
      const decoded = Buffer.from(process.env.GA4_PRIVATE_KEY_BASE64, 'base64').toString('utf8');
      const json = JSON.parse(decoded);
      clientEmail = json.client_email; // Grab the email directly from the decoded file
      privateKey = json.private_key;
    } catch (e) {
      console.error("Failed to parse Base64 key:", e);
    }
  } else {
    // Fallback to the old method just in case
    privateKey = process.env.GA4_PRIVATE_KEY?.replace(/\\n/g, '\n').replace(/"/g, '').trim() || '';
  }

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
