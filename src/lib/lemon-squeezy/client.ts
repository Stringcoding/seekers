// src/lib/lemon-squeezy/client.ts

export interface CheckoutOptions {
  variantId: string;
  productId: string;
  customerEmail: string;
  customerName: string;
  returnUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
}

export interface CheckoutResponse {
  success: boolean;
  url?: string;
  checkout_id?: string;
  expires_at?: string;
  error?: string;
}

export async function createLemonSqueezyCheckout(
  options: CheckoutOptions
): Promise<CheckoutResponse> {
  try {
    const response = await fetch('/api/lemon-squeezy/create-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create checkout');
    }

    return data;
  } catch (error: any) {
    console.error('Error creating Lemon Squeezy checkout:', error);
    return {
      success: false,
      error: error.message || 'Failed to create checkout',
    };
  }
}

export async function getCheckoutStatus(checkoutId: string): Promise<{
  success: boolean;
  status?: string;
  url?: string;
  error?: string;
}> {
  try {
    const response = await fetch(
      `/api/lemon-squeezy/create-checkout?checkout_id=${checkoutId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to get checkout status');
    }

    return data;
  } catch (error: any) {
    console.error('Error getting checkout status:', error);
    return {
      success: false,
      error: error.message || 'Failed to get checkout status',
    };
  }
}

// Verify webhook signature (for server-side validation)
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  try {
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(payload).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature || ''));
  } catch {
    return false;
  }
}