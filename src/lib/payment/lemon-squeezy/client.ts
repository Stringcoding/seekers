// src/lib/payment/lemon-squeezy/client.ts

import {
  cancelSubscription as lemonSqueezyCancelSubscription,
  createCheckout as lemonSqueezyCreateCheckout,
  getOrder as lemonSqueezyGetOrder,
  getProduct as lemonSqueezyGetProduct,
  getSubscription as lemonSqueezyGetSubscription,
  getVariant as lemonSqueezyGetVariant,
  lemonSqueezySetup,
} from '@lemonsqueezy/lemonsqueezy.js';

// ============================================================
// CONFIGURATION
// ============================================================

function configureLemonSqueezy(): void {
  const apiKey = process.env.LEMON_SQUEEZY_API_KEY;

  if (!apiKey) {
    throw new Error('LEMON_SQUEEZY_API_KEY is not set');
  }

  lemonSqueezySetup({
    apiKey,
    onError: (error) => {
      console.error('Lemon Squeezy API error:', error);
    },
  });
}

function getStoreId(): number {
  const storeId = process.env.LEMON_SQUEEZY_STORE_ID;

  if (!storeId) {
    throw new Error('LEMON_SQUEEZY_STORE_ID is not set');
  }

  const parsedStoreId = Number(storeId);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    throw new Error(
      'LEMON_SQUEEZY_STORE_ID must be a valid positive integer',
    );
  }

  return parsedStoreId;
}

// ============================================================
// CHECKOUT
// ============================================================

export interface CreateCheckoutOptions {
  /**
   * Kept for backwards compatibility with existing callers.
   *
   * Lemon Squeezy checkout creation only requires the store ID
   * and variant ID. The product ID is not sent to the API.
   */
  productId?: string;

  variantId: string | number;
  userId: string;
  userEmail: string;
  userName?: string;

  /**
   * Used as Lemon Squeezy's product_options.redirect_url.
   */
  successUrl: string;

  /**
   * Kept for backwards compatibility.
   *
   * Lemon Squeezy does not have a separate cancel_url checkout
   * parameter in createCheckout.
   */
  cancelUrl?: string;
}

export interface CreateCheckoutResult {
  url: string;
  checkoutId: string;
}

export async function createCheckoutSession(
  options: CreateCheckoutOptions,
): Promise<CreateCheckoutResult> {
  configureLemonSqueezy();

  const storeId = getStoreId();
  const variantId = Number(options.variantId);

  if (!Number.isInteger(variantId) || variantId <= 0) {
    throw new Error('Invalid Lemon Squeezy variant ID');
  }

  if (!options.userId) {
    throw new Error('User ID is required');
  }

  if (!options.userEmail) {
    throw new Error('User email is required');
  }

  if (!options.successUrl) {
    throw new Error('Success URL is required');
  }

  try {
    const checkout = await lemonSqueezyCreateCheckout(
      storeId,
      variantId,
      {
        checkoutData: {
          email: options.userEmail,
          name: options.userName,
          custom: {
            user_id: options.userId,
          },
        },

        checkoutOptions: {
          embed: false,
          media: false,
          logo: true,
        },

        productOptions: {
          redirectUrl: options.successUrl,
          receiptButtonText: 'Continue to Dashboard',
        },
      },
    );

    if (checkout.error) {
      throw new Error(
        checkout.error.message || 'Failed to create Lemon Squeezy checkout',
      );
    }

    const checkoutData = checkout.data?.data;

    if (!checkoutData) {
      throw new Error(
        'Lemon Squeezy returned an empty checkout response',
      );
    }

    const checkoutUrl = checkoutData.attributes?.url;

    if (!checkoutUrl) {
      throw new Error(
        'Lemon Squeezy checkout response did not contain a checkout URL',
      );
    }

    return {
      url: checkoutUrl,
      checkoutId: checkoutData.id,
    };
  } catch (error) {
    console.error(
      'Error creating Lemon Squeezy checkout:',
      error,
    );

    throw error;
  }
}

// ============================================================
// PRODUCTS
// ============================================================

export interface LemonSqueezyProduct {
  id: string;
  type: 'products';
  attributes: {
    store_id: number;
    name: string;
    slug: string;
    description: string | null;
    status: string;
    status_formatted?: string;
    thumb_url?: string | null;
    large_thumb_url?: string | null;
    price: number;
    price_formatted?: string;
    from_price?: number | null;
    to_price?: number | null;
    pay_what_you_want?: boolean;
    buy_now_url?: string;
    from_price_formatted?: string | null;
    to_price_formatted?: string | null;
    created_at: string;
    updated_at: string;
    test_mode: boolean;
  };
}

export async function getProduct(
  productId: string | number,
): Promise<LemonSqueezyProduct> {
  configureLemonSqueezy();

  const id = Number(productId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid Lemon Squeezy product ID');
  }

  const response = await lemonSqueezyGetProduct(id);

  if (response.error) {
    throw new Error(
      response.error.message || 'Failed to retrieve Lemon Squeezy product',
    );
  }

  const product = response.data?.data;

  if (!product) {
    throw new Error(
      'Lemon Squeezy returned an empty product response',
    );
  }

  return product as LemonSqueezyProduct;
}

// ============================================================
// VARIANTS
// ============================================================

export interface LemonSqueezyVariant {
  id: string;
  type: 'variants';
  attributes: {
    product_id: number;
    product_name?: string;
    name: string;
    description?: string | null;
    price: number;
    price_formatted?: string;
    status: string;
    status_formatted?: string;
    interval?: string | null;
    interval_count?: number | null;
    has_license_keys?: boolean;
    test_mode: boolean;
    created_at: string;
    updated_at: string;
  };
}

export async function getVariant(
  variantId: string | number,
): Promise<LemonSqueezyVariant> {
  configureLemonSqueezy();

  const id = Number(variantId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid Lemon Squeezy variant ID');
  }

  const response = await lemonSqueezyGetVariant(id);

  if (response.error) {
    throw new Error(
      response.error.message || 'Failed to retrieve Lemon Squeezy variant',
    );
  }

  const variant = response.data?.data;

  if (!variant) {
    throw new Error(
      'Lemon Squeezy returned an empty variant response',
    );
  }

  return variant as LemonSqueezyVariant;
}

// ============================================================
// SUBSCRIPTIONS
// ============================================================

export interface LemonSqueezySubscription {
  id: string;
  type: 'subscriptions';
  attributes: {
    store_id: number;
    customer_id: number;
    order_id: number;
    order_item_id: number;
    product_id: number;
    variant_id: number;
    product_name: string;
    variant_name: string;
    user_name: string;
    user_email: string;
    status:
      | 'on_trial'
      | 'active'
      | 'paused'
      | 'past_due'
      | 'unpaid'
      | 'cancelled'
      | 'expired';
    status_formatted?: string;
    pause?: {
      mode: 'free' | 'void';
      resumes_at: string | null;
    } | null;
    cancelled: boolean;
    trial_ends_at: string | null;
    billing_anchor: number;
    urls?: {
      update_payment_method: string;
      customer_portal: string;
    };
    renews_at: string;
    ends_at: string | null;
    created_at: string;
    updated_at: string;
    test_mode: boolean;
  };
}

export async function getSubscription(
  subscriptionId: string | number,
): Promise<LemonSqueezySubscription> {
  configureLemonSqueezy();

  const id = Number(subscriptionId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid Lemon Squeezy subscription ID');
  }

  const response = await lemonSqueezyGetSubscription(id);

  if (response.error) {
    throw new Error(
      response.error.message ||
        'Failed to retrieve Lemon Squeezy subscription',
    );
  }

  const subscription = response.data?.data;

  if (!subscription) {
    throw new Error(
      'Lemon Squeezy returned an empty subscription response',
    );
  }

  return subscription as LemonSqueezySubscription;
}

export async function cancelSubscription(
  subscriptionId: string | number,
): Promise<LemonSqueezySubscription> {
  configureLemonSqueezy();

  const id = Number(subscriptionId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid Lemon Squeezy subscription ID');
  }

  const response = await lemonSqueezyCancelSubscription(id);

  if (response.error) {
    throw new Error(
      response.error.message ||
        'Failed to cancel Lemon Squeezy subscription',
    );
  }

  const subscription = response.data?.data;

  if (!subscription) {
    throw new Error(
      'Lemon Squeezy returned an empty cancellation response',
    );
  }

  return subscription as LemonSqueezySubscription;
}

// ============================================================
// ORDERS
// ============================================================

export interface LemonSqueezyOrder {
  id: string;
  type: 'orders';
  attributes: {
    store_id: number;
    identifier?: string;
    order_number?: number;
    user_name: string;
    user_email: string;
    currency: string;
    currency_rate?: string;
    subtotal: number;
    discount_total: number;
    tax: number;
    total: number;
    subtotal_usd?: number;
    discount_total_usd?: number;
    tax_usd?: number;
    total_usd?: number;
    refunded: boolean;
    refunded_at?: string | null;
    created_at: string;
    updated_at: string;
    test_mode: boolean;
  };
}

export async function getOrder(
  orderId: string | number,
): Promise<LemonSqueezyOrder> {
  configureLemonSqueezy();

  const id = Number(orderId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid Lemon Squeezy order ID');
  }

  const response = await lemonSqueezyGetOrder(id);

  if (response.error) {
    throw new Error(
      response.error.message ||
        'Failed to retrieve Lemon Squeezy order',
    );
  }

  const order = response.data?.data;

  if (!order) {
    throw new Error(
      'Lemon Squeezy returned an empty order response',
    );
  }

  return order as LemonSqueezyOrder;
}