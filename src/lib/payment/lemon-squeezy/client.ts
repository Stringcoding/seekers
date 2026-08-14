// src/lib/payment/lemon-squeezy/client.ts

import { LemonSqueezy } from '@lemonsqueezy/lemonsqueezy.js';

let lemonSqueezyClient: LemonSqueezy | null = null;

export function getLemonSqueezyClient(): LemonSqueezy {
  if (!lemonSqueezyClient) {
    const apiKey = process.env.LEMON_SQUEEZY_API_KEY;
    if (!apiKey) {
      throw new Error('LEMON_SQUEEZY_API_KEY is not set');
    }
    lemonSqueezyClient = new LemonSqueezy(apiKey);
  }
  return lemonSqueezyClient;
}

// =============================================
// CHECKOUT
// =============================================

interface CreateCheckoutOptions {
  productId: string;
  variantId: string;
  userId: string;
  userEmail: string;
  userName?: string;
  successUrl: string;
  cancelUrl: string;
}

export async function createCheckoutSession(options: CreateCheckoutOptions): Promise<{ url: string; checkoutId: string }> {
  const client = getLemonSqueezyClient();

  try {
    const response = await client.createCheckout({
      data: {
        type: 'checkouts',
        attributes: {
          product_id: options.productId,
          variant_id: options.variantId,
          checkout_data: {
            email: options.userEmail,
            name: options.userName,
          },
          attributes: {
            first_name: options.userName?.split(' ')[0] || '',
            last_name: options.userName?.split(' ').slice(1).join(' ') || '',
            email: options.userEmail,
          },
        },
        relationships: {
          store: {
            data: {
              type: 'stores',
              id: process.env.LEMON_SQUEEZY_STORE_ID!,
            },
          },
        },
      },
    });

    // Store user reference in metadata
    // The checkout response includes the URL
    const checkoutUrl = response.data.attributes.url;
    const checkoutId = response.data.id;

    // Update checkout with custom data (user reference)
    await client.updateCheckout(checkoutId, {
      data: {
        type: 'checkouts',
        id: checkoutId,
        attributes: {
          custom: {
            user_id: options.userId,
          },
        },
      },
    });

    return {
      url: checkoutUrl,
      checkoutId: checkoutId,
    };

  } catch (error) {
    console.error('Error creating Lemon Squeezy checkout:', error);
    throw error;
  }
}

// =============================================
// PRODUCTS
// =============================================

export interface LemonSqueezyProduct {
  id: string;
  type: string;
  attributes: {
    name: string;
    description: string;
    status: string;
    price: number;
    currency: string;
  };
}

export async function getProduct(productId: string): Promise<LemonSqueezyProduct> {
  const client = getLemonSqueezyClient();
  const response = await client.getProduct(productId);
  return response.data as LemonSqueezyProduct;
}

export async function getVariant(variantId: string): Promise<any> {
  const client = getLemonSqueezyClient();
  const response = await client.getVariant(variantId);
  return response.data;
}

// =============================================
// SUBSCRIPTIONS
// =============================================

export interface LemonSqueezySubscription {
  id: string;
  type: string;
  attributes: {
    status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'on_trial';
    started_at: string;
    ends_at: string | null;
    cancelled_at: string | null;
  };
  relationships: {
    order: {
      data: {
        id: string;
        type: string;
      };
    };
    product: {
      data: {
        id: string;
        type: string;
      };
    };
    variant: {
      data: {
        id: string;
        type: string;
      };
    };
  };
}

export async function getSubscription(subscriptionId: string): Promise<LemonSqueezySubscription> {
  const client = getLemonSqueezyClient();
  const response = await client.getSubscription(subscriptionId);
  return response.data as LemonSqueezySubscription;
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const client = getLemonSqueezyClient();
  await client.cancelSubscription(subscriptionId);
}

// =============================================
// ORDERS
// =============================================

export interface LemonSqueezyOrder {
  id: string;
  type: string;
  attributes: {
    status: string;
    total: number;
    currency: string;
    refunded_amount: number | null;
    created_at: string;
  };
  relationships: {
    product: {
      data: {
        id: string;
        type: string;
      };
    };
    variant: {
      data: {
        id: string;
        type: string;
      };
    };
  };
}

export async function getOrder(orderId: string): Promise<LemonSqueezyOrder> {
  const client = getLemonSqueezyClient();
  const response = await client.getOrder(orderId);
  return response.data as LemonSqueezyOrder;
}