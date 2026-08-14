// src/app/api/webhooks/lemon-squeezy/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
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
    const webhookSecret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('LEMON_SQUEEZY_WEBHOOK_SECRET is not set');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    const isValid = verifyWebhookSignature(rawBody, signature, webhookSecret);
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

    console.log(`📨 Webhook received: ${eventName}`);

    // 4. Handle different event types
    switch (eventName) {
      case WEBHOOK_EVENTS.ORDER_CREATED:
        await handleOrderCreated(data);
        break;

      case WEBHOOK_EVENTS.ORDER_REFUNDED:
        await handleOrderRefunded(data);
        break;

      case WEBHOOK_EVENTS.ORDER_FAILED:
        await handleOrderFailed(data);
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

      default:
        console.log(`⚠️ Unhandled webhook event: ${eventName}`);
    }

    return NextResponse.json({ received: true });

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

/**
 * Handle ORDER_CREATED event
 * - Create purchase record
 * - Create entitlement
 * - Create enrollment (if course)
 */
async function handleOrderCreated(data: any) {
  const order = data.attributes;
  const orderId = data.id;

  console.log(`🛒 Processing order: ${orderId}`);

  // Extract metadata
  const productId = data.relationships?.product?.data?.id;
  const variantId = data.relationships?.variant?.data?.id;
  const userId = order.custom?.user_id || null;

  if (!userId) {
    console.error('❌ No user_id in order metadata');
    return;
  }

  // Get product mapping from your database
  const mapping = await getAcademyProductFromLemonSqueezy(productId, variantId);
  if (!mapping) {
    console.error(`❌ No mapping found for product: ${productId}, variant: ${variantId}`);
    return;
  }

  // Check if purchase already exists (idempotency)
  const { data: existingPurchase } = await supabaseAdmin
    .from('academy_purchases')
    .select('id')
    .eq('transaction_reference', orderId)
    .single();

  if (existingPurchase) {
    console.log(`✅ Purchase already processed: ${orderId}`);
    return;
  }

  // 1. Create purchase record
  const { data: purchase, error: purchaseError } = await supabaseAdmin
    .from('academy_purchases')
    .insert({
      user_id: userId,
      product_id: mapping.academyProductId,
      product_price_id: mapping.academyPriceId,
      amount: order.total || 0,
      currency: order.currency || 'USD',
      payment_provider: 'lemon_squeezy',
      transaction_reference: orderId,
      status: 'completed',
      metadata: {
        lemon_squeezy_order_id: orderId,
        lemon_squeezy_product_id: productId,
        lemon_squeezy_variant_id: variantId,
        raw_data: order,
      },
    })
    .select()
    .single();

  if (purchaseError) {
    console.error('❌ Failed to create purchase:', purchaseError);
    return;
  }

  console.log(`✅ Purchase created: ${purchase.id}`);

  // 2. Create or update order
  await createOrder(userId, orderId, mapping, order);

  // 3. Create entitlement
  const { data: entitlement, error: entitlementError } = await supabaseAdmin
    .from('academy_entitlements')
    .insert({
      user_id: userId,
      resource_type: mapping.resourceType,
      resource_id: mapping.resourceId,
      source: 'purchase',
      included_attempts: getAttemptsForResourceType(mapping.resourceType),
      used_attempts: 0,
      is_active: true,
      expires_at: getExpiryForResourceType(mapping.resourceType),
    })
    .select()
    .single();

  if (entitlementError) {
    console.error('❌ Failed to create entitlement:', entitlementError);
    return;
  }

  console.log(`✅ Entitlement created: ${entitlement.id}`);

  // 4. If it's a course, create enrollment
  if (mapping.resourceType === 'course') {
    await createEnrollment(userId, mapping.resourceId, purchase.id, order);
  }

  // 5. If it's an exam, log it
  if (mapping.resourceType === 'exam') {
    console.log(`✅ Assessment entitlement granted for exam: ${mapping.resourceId}`);
  }
}

/**
 * Handle ORDER_REFUNDED event
 */
async function handleOrderRefunded(data: any) {
  const orderId = data.id;
  console.log(`🔄 Processing refund: ${orderId}`);

  // Update purchase status
  const { error } = await supabaseAdmin
    .from('academy_purchases')
    .update({
      status: 'refunded',
      updated_at: new Date().toISOString(),
    })
    .eq('transaction_reference', orderId);

  if (error) {
    console.error('❌ Failed to update refund status:', error);
    return;
  }

  // Get the purchase to find the entitlement
  const { data: purchase } = await supabaseAdmin
    .from('academy_purchases')
    .select('user_id, product_id')
    .eq('transaction_reference', orderId)
    .single();

  if (purchase) {
    // Deactivate entitlement
    await supabaseAdmin
      .from('academy_entitlements')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', purchase.user_id)
      .eq('resource_id', purchase.product_id);

    console.log(`✅ Entitlement deactivated for refund: ${orderId}`);
  }
}

/**
 * Handle ORDER_FAILED event
 */
async function handleOrderFailed(data: any) {
  const orderId = data.id;
  console.log(`❌ Processing failed order: ${orderId}`);

  await supabaseAdmin
    .from('academy_purchases')
    .update({
      status: 'failed',
      updated_at: new Date().toISOString(),
    })
    .eq('transaction_reference', orderId);
}

/**
 * Handle SUBSCRIPTION_CREATED event
 */
async function handleSubscriptionCreated(data: any) {
  const subscription = data.attributes;
  const subscriptionId = data.id;
  console.log(`🔄 Processing subscription created: ${subscriptionId}`);

  // Get order ID from subscription
  const orderId = data.relationships?.order?.data?.id;
  if (!orderId) {
    console.error('❌ No order ID in subscription');
    return;
  }

  // Get the purchase
  const { data: purchase } = await supabaseAdmin
    .from('academy_purchases')
    .select('user_id, product_id')
    .eq('transaction_reference', orderId)
    .single();

  if (!purchase) {
    console.error(`❌ No purchase found for order: ${orderId}`);
    return;
  }

  // Create subscription record
  await supabaseAdmin
    .from('academy_subscriptions')
    .insert({
      user_id: purchase.user_id,
      subscription_plan_id: purchase.product_id,
      status: subscription.status || 'active',
      started_at: subscription.started_at || new Date().toISOString(),
      expires_at: subscription.ends_at || null,
      payment_provider_subscription_id: subscriptionId,
      assessments_used_this_month: 0,
      assessments_limit: 5, // Default, adjust based on plan
      usage_reset_at: new Date().toISOString(),
    });

  console.log(`✅ Subscription created: ${subscriptionId}`);
}

/**
 * Handle SUBSCRIPTION_CANCELLED event
 */
async function handleSubscriptionCancelled(data: any) {
  const subscriptionId = data.id;
  console.log(`🔄 Processing subscription cancelled: ${subscriptionId}`);

  await supabaseAdmin
    .from('academy_subscriptions')
    .update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);
}

/**
 * Handle SUBSCRIPTION_EXPIRED event
 */
async function handleSubscriptionExpired(data: any) {
  const subscriptionId = data.id;
  console.log(`🔄 Processing subscription expired: ${subscriptionId}`);

  await supabaseAdmin
    .from('academy_subscriptions')
    .update({
      status: 'expired',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);
}

// =============================================
// HELPER FUNCTIONS
// =============================================

async function createOrder(
  userId: string,
  orderId: string,
  mapping: any,
  order: any
) {
  const { data, error } = await supabaseAdmin
    .from('academy_orders')
    .insert({
      user_id: userId,
      course_id: mapping.resourceType === 'course' ? mapping.resourceId : null,
      order_id: orderId,
      variant_id: mapping.lemonSqueezyVariantId,
      product_id: mapping.lemonSqueezyProductId,
      status: 'paid',
      amount: order.total || 0,
      currency: order.currency || 'USD',
      customer_email: order.custom?.email || null,
      customer_name: order.custom?.name || null,
      metadata: {
        checkout_id: orderId,
        product_name: order.product_name || null,
      },
    })
    .select()
    .single();

  if (error) {
    console.error('❌ Failed to create order:', error);
    return null;
  }

  // Create order items
  await supabaseAdmin
    .from('academy_order_items')
    .insert({
      order_id: data.id,
      course_id: mapping.resourceType === 'course' ? mapping.resourceId : null,
      variant_id: mapping.lemonSqueezyVariantId,
      product_id: mapping.lemonSqueezyProductId,
      quantity: 1,
      unit_price: order.total || 0,
      currency: order.currency || 'USD',
    });

  return data;
}

async function createEnrollment(
  userId: string,
  courseId: string,
  purchaseId: string,
  order: any
) {
  // Check if already enrolled
  const { data: existing } = await supabaseAdmin
    .from('academy_course_enrollments')
    .select('id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .single();

  if (existing) {
    console.log(`✅ User already enrolled in course: ${courseId}`);
    return;
  }

  const { data, error } = await supabaseAdmin
    .from('academy_course_enrollments')
    .insert({
      user_id: userId,
      course_id: courseId,
      status: 'active',
      progress: 0,
      enrolled_at: new Date().toISOString(),
      payment_id: purchaseId,
      amount_paid: order.total || 0,
      payment_status: 'paid',
    })
    .select()
    .single();

  if (error) {
    console.error('❌ Failed to create enrollment:', error);
    return;
  }

  console.log(`✅ Enrollment created: ${data.id}`);
}

function getAttemptsForResourceType(resourceType: string): number {
  switch (resourceType) {
    case 'exam':
      return 3;
    case 'course':
      return 1;
    default:
      return 1;
  }
}

function getExpiryForResourceType(resourceType: string): string | null {
  switch (resourceType) {
    case 'exam':
      // 90 days from now
      const date = new Date();
      date.setDate(date.getDate() + 90);
      return date.toISOString();
    case 'course':
      // 365 days from now
      const date2 = new Date();
      date2.setDate(date2.getDate() + 365);
      return date2.toISOString();
    default:
      return null;
  }
}

// =============================================
// OPTIONS - CORS
// =============================================

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-signature',
    },
  });
}