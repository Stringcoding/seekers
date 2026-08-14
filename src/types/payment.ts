// src/types/payment.ts

export interface PaymentProvider {
  id: string;
  name: string;
  isActive: boolean;
}

export interface CheckoutSession {
  id: string;
  url: string;
  provider: string;
  resourceType: 'course' | 'assessment' | 'subscription' | 'bundle';
  resourceId: string;
  amount: number;
  currency: string;
}

export interface PaymentWebhookEvent {
  id: string;
  type: 'order_created' | 'order_refunded' | 'subscription_created' | 'subscription_cancelled' | 'subscription_expired';
  data: {
    id: string;
    attributes: {
      status: string;
      total: number;
      currency: string;
      refunded_amount?: number;
    };
    relationships: {
      product: { data: { id: string } };
      variant?: { data: { id: string } };
      store?: { data: { id: string } };
    };
  };
}

export interface PaymentResult {
  success: boolean;
  purchaseId?: string;
  entitlementId?: string;
  subscriptionId?: string;
  error?: string;
}