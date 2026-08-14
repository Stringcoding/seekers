// src/app/api/webhooks/lemon-squeezy/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature, parseWebhookEvent, WEBHOOK_EVENTS } from '@/lib/payment/lemon-squeezy/webhook';
import { getAcademyProductFromLemonSqueezy } from '@/lib/payment/lemon-squeezy/products';

// =============================================
// WEBHOOK HANDLER
// =============================================

export async function POST(request: NextRequest) {
  try {
    // 1. Get raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get('x-signature') || '';

    // 2. Verify webhook signature
    const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    if (!secret) {
      console.error('LEMON_SQUEEZY_WEBHOOK_SECRET not set');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    const isValid = verifyWebhookSignature(rawBody, signature, secret);
    if (!isValid) {
      console.error('Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // 3. Parse the event
    const body = JSON.parse(rawBody);
    const { eventName, data } = parseWebhookEvent(body);

    console.log(`Processing webhook: ${eventName}`);

    // 4. Handle the event
    switch (eventName) {
      case WEBHOOK_EVENTS.ORDER_CREATED:
        await handleOrderCreated(data);
        break;
      case WEBHOOK_EVENTS.ORDER_REFUNDED:
        await handleOrderRefunded(data);
        break;
      case WEBHOOK_EVENTS.SUBSCRIPTION_CREATED:
        await handleSubscriptionCreated(data);
        break;
      case WEBHOOK_EVENTS.SUBSCRIPTION_CANCELLED:
        await handleSubscriptionCancelled(data);
        break;
      case WEBHOOK_EVENTS.SUBSCRIPTION_EXPIRED:
        await handleSubscriptionExpired(data);
        break;
      case WEBHOOK_EVENTS.SUBSCRIPTION_PAST_DUE:
        await handleSubscriptionPastDue(data);
        break;
      default:
        console.log(`Unhandled webhook event: ${eventName}`);
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

// =============================================
// EVENT HANDLERS
// =============================================

async function handleOrderCreated(data: any) {
  const supabase = createClient();
  
  // Extract data
  const orderId = data.id;
  const attributes = data.attributes;
  const productId = data.relationships?.product?.data?.id;
  const variantId = data.relationships?.variant?.data?.id;
  const customData = data.attributes?.custom || {};
  const userId = customData.user_id;

  if (!userId || !productId) {
    console.error('Missing user_id or product_id in webhook data');
    return;
  }

  // Get the product mapping
  const mapping = await getAcademyProductFromLemonSqueezy(productId, variantId);
  if (!mapping) {
    console.error('Product mapping not found:', { productId, variantId });
    return;
  }

  // Check for duplicate purchase (idempotency)
  const { data: existingPurchase } = await supabase
    .from('academy_purchases')
    .select('id')
    .eq('transaction_reference', orderId)
    .single();

  if (existingPurchase) {
    console.log(`Purchase already processed: ${orderId}`);
    return;
  }

  // Create purchase record
  const { data: purchase, error: purchaseError } = await supabase
    .from('academy_purchases')
    .insert({
      user_id: userId,
      product_id: mapping.academyProductId,
      product_price_id: mapping.academyPriceId,
      amount: attributes.total / 100, // Convert from cents
      currency: attributes.currency || 'USD',
      payment_provider: 'lemon_squeezy',
      transaction_reference: orderId,
      status: 'completed',
      paid_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (purchaseError) {
    console.error('Failed to create purchase:', purchaseError);
    return;
  }

  // Create entitlement based on resource type
  await createEntitlement({
    userId,
    resourceType: mapping.resourceType,
    resourceId: mapping.resourceId,
    source: 'purchase',
    includedAttempts: 1,
    expiresAt: null, // Permanent access for one-time purchases
  });

  // Handle specific resource types
  switch (mapping.resourceType) {
    case 'course':
      await enrollUserInCourse(userId, mapping.resourceId);
      break;
    case 'exam':
      await grantAssessmentAccess(userId, mapping.resourceId);
      break;
    case 'subscription_plan':
      // Handled by subscription webhook
      break;
    case 'bundle':
      await handleBundlePurchase(userId, mapping.resourceId);
      break;
  }

  console.log(`✅ Purchase processed: ${orderId} for user ${userId}`);
}

async function handleOrderRefunded(data: any) {
  const supabase = createClient();
  const orderId = data.id;
  const attributes = data.attributes;

  // Update purchase status
  const { error } = await supabase
    .from('academy_purchases')
    .update({
      status: 'refunded',
      updated_at: new Date().toISOString(),
    })
    .eq('transaction_reference', orderId);

  if (error) {
    console.error('Failed to update purchase status:', error);
    return;
  }

  // Get the purchase to find associated entitlements
  const { data: purchase } = await supabase
    .from('academy_purchases')
    .select('user_id, product_id')
    .eq('transaction_reference', orderId)
    .single();

  if (purchase) {
    // Deactivate entitlements
    await supabase
      .from('academy_entitlements')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', purchase.user_id)
      .eq('source', 'purchase')
      .eq('is_active', true);
  }

  console.log(`✅ Refund processed: ${orderId}`);
}

async function handleSubscriptionCreated(data: any) {
  const supabase = createClient();
  
  const subscriptionId = data.id;
  const attributes = data.attributes;
  const productId = data.relationships?.product?.data?.id;
  const variantId = data.relationships?.variant?.data?.id;
  const orderId = data.relationships?.order?.data?.id;

  // Get the order to find user
  const { data: order } = await supabase
    .from('academy_purchases')
    .select('user_id')
    .eq('transaction_reference', orderId)
    .single();

  if (!order) {
    console.error('Order not found:', orderId);
    return;
  }

  // Get product mapping
  const mapping = await getAcademyProductFromLemonSqueezy(productId, variantId);
  if (!mapping) {
    console.error('Product mapping not found:', { productId, variantId });
    return;
  }

  // Get subscription plan
  const { data: plan } = await supabase
    .from('academy_subscription_plans')
    .select('id')
    .eq('product_id', mapping.academyProductId)
    .single();

  if (!plan) {
    console.error('Subscription plan not found:', mapping.academyProductId);
    return;
  }

  // Create subscription record
  const { data: subscription, error: subError } = await supabase
    .from('academy_subscriptions')
    .insert({
      user_id: order.user_id,
      subscription_plan_id: plan.id,
      status: attributes.status === 'active' ? 'active' : 'active', // Map statuses
      started_at: attributes.started_at,
      expires_at: attributes.ends_at,
      payment_provider_subscription_id: subscriptionId,
      assessments_limit: 0, // Will be set from plan
      usage_reset_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (subError) {
    console.error('Failed to create subscription:', subError);
    return;
  }

  // Create entitlement
  await createEntitlement({
    userId: order.user_id,
    resourceType: 'subscription_plan',
    resourceId: plan.id,
    source: 'purchase',
    includedAttempts: 0, // Subscription benefits are handled differently
    expiresAt: attributes.ends_at,
  });

  console.log(`✅ Subscription created: ${subscriptionId}`);
}

async function handleSubscriptionCancelled(data: any) {
  const supabase = createClient();
  const subscriptionId = data.id;
  const attributes = data.attributes;

  await supabase
    .from('academy_subscriptions')
    .update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);

  console.log(`✅ Subscription cancelled: ${subscriptionId}`);
}

async function handleSubscriptionExpired(data: any) {
  const supabase = createClient();
  const subscriptionId = data.id;

  await supabase
    .from('academy_subscriptions')
    .update({
      status: 'expired',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);

  // Deactivate entitlements
  const { data: subscription } = await supabase
    .from('academy_subscriptions')
    .select('user_id, subscription_plan_id')
    .eq('payment_provider_subscription_id', subscriptionId)
    .single();

  if (subscription) {
    await supabase
      .from('academy_entitlements')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', subscription.user_id)
      .eq('resource_type', 'subscription_plan')
      .eq('resource_id', subscription.subscription_plan_id)
      .eq('is_active', true);
  }

  console.log(`✅ Subscription expired: ${subscriptionId}`);
}

async function handleSubscriptionPastDue(data: any) {
  const supabase = createClient();
  const subscriptionId = data.id;

  await supabase
    .from('academy_subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);

  console.log(`⚠️ Subscription past due: ${subscriptionId}`);
}

// =============================================
// HELPER FUNCTIONS
// =============================================

async function createEntitlement(params: {
  userId: string;
  resourceType: string;
  resourceId: string;
  source: string;
  includedAttempts: number;
  expiresAt: string | null;
}) {
  const supabase = createClient();

  const { error } = await supabase
    .from('academy_entitlements')
    .insert({
      user_id: params.userId,
      resource_type: params.resourceType,
      resource_id: params.resourceId,
      source: params.source,
      included_attempts: params.includedAttempts,
      used_attempts: 0,
      expires_at: params.expiresAt,
      is_active: true,
    });

  if (error) {
    console.error('Failed to create entitlement:', error);
    throw error;
  }
}

async function enrollUserInCourse(userId: string, courseId: string) {
  const supabase = createClient();

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 90); // 90 days access

  const { error } = await supabase
    .from('academy_course_enrollments')
    .insert({
      user_id: userId,
      course_id: courseId,
      status: 'active',
      progress: 0,
      enrolled_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
      payment_status: 'paid',
    });

  if (error) {
    console.error('Failed to enroll user:', error);
    throw error;
  }
}

async function grantAssessmentAccess(userId: string, examId: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from('academy_exam_attempts')
    .insert({
      user_id: userId,
      exam_id: examId,
      attempt_number: 1,
      status: 'in_progress',
      started_at: new Date().toISOString(),
    });

  if (error) {
    console.error('Failed to grant assessment access:', error);
    throw error;
  }
}

async function handleBundlePurchase(userId: string, bundleId: string) {
  // Implementation for bundle purchases
  // This would enroll user in multiple courses/assessments
  console.log(`Bundle purchase: ${bundleId} for user ${userId}`);
}