// src/lib/lemon-squeezy/client.ts

/**
 * Lemon Squeezy API Client
 * 
 * This module provides a typed interface for interacting with the Lemon Squeezy API
 * through our Next.js API routes. It handles checkout creation, status checking,
 * and webhook signature verification.
 */

// =============================================
// TYPES
// =============================================

export interface CheckoutOptions {
  /** The Lemon Squeezy variant ID for the product */
  variantId: string;
  /** The Lemon Squeezy product ID (optional, used for tracking) */
  productId: string;
  /** Customer's email address */
  customerEmail: string;
  /** Customer's full name */
  customerName: string;
  /** URL to redirect to after successful payment */
  returnUrl: string;
  /** URL to redirect to if payment is cancelled */
  cancelUrl: string;
  /** Additional metadata to attach to the checkout */
  metadata?: Record<string, any>;
  /** Quantity of items to purchase (default: 1) */
  quantity?: number;
  /** Discount code to apply */
  discountCode?: string;
  /** Billing address information */
  billingAddress?: {
    name?: string;
    email?: string;
    country?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
}

export interface CheckoutResponse {
  /** Whether the checkout was created successfully */
  success: boolean;
  /** The checkout URL to redirect the user to */
  url?: string;
  /** The Lemon Squeezy checkout ID */
  checkout_id?: string;
  /** When the checkout expires */
  expires_at?: string;
  /** Error message if checkout creation failed */
  error?: string;
  /** Additional details from the API */
  details?: any;
}

export interface CheckoutStatusResponse {
  /** Whether the status check was successful */
  success: boolean;
  /** The current status of the checkout */
  status?: 'pending' | 'completed' | 'paid' | 'expired' | 'failed';
  /** The checkout URL */
  url?: string;
  /** When the checkout expires */
  expires_at?: string;
  /** Whether the checkout is completed/paid */
  is_completed?: boolean;
  /** Whether the checkout has expired */
  is_expired?: boolean;
  /** The user ID associated with the checkout */
  user_id?: string;
  /** Error message if status check failed */
  error?: string;
}

export interface WebhookVerificationResult {
  /** Whether the signature is valid */
  valid: boolean;
  /** Error message if verification failed */
  error?: string;
}

// =============================================
// CONSTANTS
// =============================================

const API_BASE_URL = '/api/lemon-squeezy';
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

// =============================================
// MAIN CLIENT FUNCTIONS
// =============================================

/**
 * Create a new Lemon Squeezy checkout session
 * 
 * @param options - Checkout configuration options
 * @returns CheckoutResponse with URL and checkout ID
 * 
 * @example
 * ```ts
 * const result = await createLemonSqueezyCheckout({
 *   variantId: 'var_123',
 *   productId: 'prod_456',
 *   customerEmail: 'user@example.com',
 *   customerName: 'John Doe',
 *   returnUrl: 'https://example.com/success',
 *   cancelUrl: 'https://example.com/cancel',
 * });
 * 
 * if (result.success && result.url) {
 *   window.location.href = result.url;
 * }
 * ```
 */
export async function createLemonSqueezyCheckout(
  options: CheckoutOptions
): Promise<CheckoutResponse> {
  // Validate required fields
  if (!options.variantId) {
    console.error('❌ Missing variantId in checkout options');
    return {
      success: false,
      error: 'Variant ID is required',
    };
  }

  if (!options.customerEmail) {
    console.error('❌ Missing customerEmail in checkout options');
    return {
      success: false,
      error: 'Customer email is required',
    };
  }

  if (!validateEmail(options.customerEmail)) {
    console.error('❌ Invalid customer email:', options.customerEmail);
    return {
      success: false,
      error: 'Invalid email address',
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/create-checkout`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify(options),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Checkout creation failed:', {
        status: response.status,
        error: data.error,
        details: data.details,
      });
      
      return {
        success: false,
        error: data.error || `Checkout creation failed (${response.status})`,
        details: data.details,
      };
    }

    console.log(`✅ Checkout created: ${data.checkout_id}`);

    return {
      success: true,
      url: data.url,
      checkout_id: data.checkout_id,
      expires_at: data.expires_at,
    };

  } catch (error: any) {
    console.error('❌ Error creating checkout:', {
      message: error.message,
      stack: error.stack,
    });

    return {
      success: false,
      error: error.message || 'Failed to create checkout. Please try again.',
    };
  }
}

/**
 * Get the status of a checkout session
 * 
 * @param checkoutId - The Lemon Squeezy checkout ID
 * @returns CheckoutStatusResponse with status information
 * 
 * @example
 * ```ts
 * const status = await getCheckoutStatus('chk_123');
 * if (status.is_completed) {
 *   // Redirect to course
 *   window.location.href = '/dashboard/academy';
 * }
 * ```
 */
export async function getCheckoutStatus(
  checkoutId: string
): Promise<CheckoutStatusResponse> {
  if (!checkoutId) {
    return {
      success: false,
      error: 'Checkout ID is required',
    };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/create-checkout?checkout_id=${encodeURIComponent(checkoutId)}`,
      {
        method: 'GET',
        headers: DEFAULT_HEADERS,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Checkout status check failed:', {
        status: response.status,
        error: data.error,
      });

      return {
        success: false,
        error: data.error || `Status check failed (${response.status})`,
      };
    }

    return {
      success: true,
      status: data.status,
      url: data.url,
      expires_at: data.expires_at,
      is_completed: data.is_completed,
      is_expired: data.is_expired,
      user_id: data.user_id,
    };

  } catch (error: any) {
    console.error('❌ Error getting checkout status:', error);

    return {
      success: false,
      error: error.message || 'Failed to get checkout status',
    };
  }
}

/**
 * Get the status of a checkout by order ID
 * 
 * @param orderId - The internal order ID
 * @returns CheckoutStatusResponse with status information
 */
export async function getCheckoutStatusByOrder(
  orderId: string
): Promise<CheckoutStatusResponse> {
  if (!orderId) {
    return {
      success: false,
      error: 'Order ID is required',
    };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/create-checkout?order_id=${encodeURIComponent(orderId)}`,
      {
        method: 'GET',
        headers: DEFAULT_HEADERS,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to get checkout status',
      };
    }

    return {
      success: true,
      status: data.status,
      url: data.url,
      expires_at: data.expires_at,
      is_completed: data.is_completed,
      is_expired: data.is_expired,
      user_id: data.user_id,
    };

  } catch (error: any) {
    console.error('❌ Error getting checkout status by order:', error);
    return {
      success: false,
      error: error.message || 'Failed to get checkout status',
    };
  }
}

// =============================================
// WEBHOOK VERIFICATION
// =============================================

/**
 * Verify a Lemon Squeezy webhook signature
 * 
 * @param payload - The raw webhook payload string
 * @param signature - The x-signature header value
 * @param secret - The webhook secret from environment
 * @returns WebhookVerificationResult with validation status
 * 
 * @example
 * ```ts
 * const payload = await request.text();
 * const signature = request.headers.get('x-signature');
 * const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
 * 
 * const result = verifyWebhookSignature(payload, signature, secret);
 * if (!result.valid) {
 *   return new Response('Invalid signature', { status: 401 });
 * }
 * ```
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string
): WebhookVerificationResult {
  if (!signature) {
    return {
      valid: false,
      error: 'Missing signature header',
    };
  }

  if (!secret) {
    return {
      valid: false,
      error: 'Webhook secret not configured',
    };
  }

  if (!payload) {
    return {
      valid: false,
      error: 'Empty payload',
    };
  }

  try {
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(payload).digest('hex');

    // Use timingSafeEqual to prevent timing attacks
    const expected = Buffer.from(digest);
    const actual = Buffer.from(signature);

    if (expected.length !== actual.length) {
      return {
        valid: false,
        error: 'Invalid signature length',
      };
    }

    const valid = crypto.timingSafeEqual(expected, actual);

    return {
      valid,
      error: valid ? undefined : 'Invalid signature',
    };

  } catch (error: any) {
    console.error('❌ Signature verification error:', error);
    return {
      valid: false,
      error: error.message || 'Verification failed',
    };
  }
}

// =============================================
// HELPER FUNCTIONS
// =============================================

/**
 * Validate an email address format
 */
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Format currency amount for display
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Check if a checkout is still valid (not expired)
 */
export function isCheckoutValid(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return true;
  try {
    const expiry = new Date(expiresAt);
    return expiry > new Date();
  } catch {
    return false;
  }
}

/**
 * Get the time remaining until a checkout expires
 */
export function getCheckoutTimeRemaining(expiresAt: string | null | undefined): number | null {
  if (!expiresAt) return null;
  try {
    const expiry = new Date(expiresAt);
    const remaining = expiry.getTime() - Date.now();
    return Math.max(0, remaining);
  } catch {
    return null;
  }
}

// =============================================
// REACT HOOKS (Optional)
// =============================================

/**
 * React hook for managing checkout state
 * 
 * @example
 * ```tsx
 * const { createCheckout, loading, error } = useLemonSqueezyCheckout();
 * 
 * const handleEnroll = async () => {
 *   const result = await createCheckout({
 *     variantId: 'var_123',
 *     // ... other options
 *   });
 *   if (result.success) {
 *     window.location.href = result.url;
 *   }
 * };
 * ```
 */
export function useLemonSqueezyCheckout() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCheckout = useCallback(
    async (options: CheckoutOptions): Promise<CheckoutResponse> => {
      setLoading(true);
      setError(null);

      try {
        const result = await createLemonSqueezyCheckout(options);
        if (!result.success) {
          setError(result.error || 'Failed to create checkout');
        }
        return result;
      } catch (err: any) {
        const errorMessage = err.message || 'An unexpected error occurred';
        setError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    createCheckout,
    loading,
    error,
    clearError: () => setError(null),
  };
}

// Import React hooks for the hook implementation
import { useState, useCallback } from 'react';

// =============================================
// EXPORTS
// =============================================

export default {
  createCheckout: createLemonSqueezyCheckout,
  getCheckoutStatus,
  getCheckoutStatusByOrder,
  verifyWebhookSignature,
  formatCurrency,
  isCheckoutValid,
  getCheckoutTimeRemaining,
  useLemonSqueezyCheckout,
};