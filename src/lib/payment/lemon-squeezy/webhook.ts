// src/lib/payment/lemon-squeezy/webhook.ts

import crypto from 'crypto';

export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  try {
    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(payload).digest('hex');
    return crypto.timingSafeEqual(
      Buffer.from(digest),
      Buffer.from(signature)
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return false;
  }
}

export function parseWebhookEvent(body: any): {
  eventName: string;
  data: any;
} {
  const eventName = body.meta?.event_name || body.type;
  const data = body.data;
  return { eventName, data };
}

// =============================================
// WEBHOOK EVENT TYPES
// =============================================

export const WEBHOOK_EVENTS = {
  ORDER_CREATED: 'order_created',
  ORDER_REFUNDED: 'order_refunded',
  ORDER_FAILED: 'order_failed',
  SUBSCRIPTION_CREATED: 'subscription_created',
  SUBSCRIPTION_UPDATED: 'subscription_updated',
  SUBSCRIPTION_CANCELLED: 'subscription_cancelled',
  SUBSCRIPTION_EXPIRED: 'subscription_expired',
  SUBSCRIPTION_PAUSED: 'subscription_paused',
  SUBSCRIPTION_UNPAUSED: 'subscription_unpaused',
  SUBSCRIPTION_PAST_DUE: 'subscription_past_due',
} as const;

export type WebhookEvent = typeof WEBHOOK_EVENTS[keyof typeof WEBHOOK_EVENTS];

// =============================================
// WEBHOOK EVENT TYPES HELPERS
// =============================================

export function isSubscriptionEvent(eventName: string): boolean {
  return eventName.startsWith('subscription_');
}

export function isOrderEvent(eventName: string): boolean {
  return eventName.startsWith('order_');
}

// =============================================
// WEBHOOK DATA EXTRACTORS
// =============================================

export function extractUserId(data: any): string | null {
  return data.attributes?.custom?.user_id || null;
}

export function extractOrderId(data: any): string | null {
  return data.id || null;
}

export function extractSubscriptionId(data: any): string | null {
  return data.id || null;
}

export function extractAmount(data: any): number {
  return data.attributes?.total || 0;
}

export function extractCurrency(data: any): string {
  return data.attributes?.currency || 'USD';
}

export function extractStatus(data: any): string {
  return data.attributes?.status || 'unknown';
}

export function extractCustomerEmail(data: any): string | null {
  return data.attributes?.user_email || data.attributes?.customer_email || null;
}

export function extractCustomerName(data: any): string | null {
  return data.attributes?.user_name || data.attributes?.customer_name || null;
}