// src/app/api/webhooks/lemon-squeezy/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { verifyWebhookSignature, parseWebhookEvent, WEBHOOK_EVENTS } from '@/lib/payment/lemon-squeezy/webhook';
import { getAcademyProductFromLemonSqueezy } from '@/lib/payment/lemon-squeezy/products';
import { 
  sendPaymentConfirmationEmail, 
  sendReceiptEmail, 
  sendAccessGrantedEmail 
} from '@/lib/email';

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

      case WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED:
        await handleSubscriptionUpdated(data);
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

      // ❌ REMOVED: SUBSCRIPTION_RESUMED doesn't exist
      // Instead, subscription resume triggers SUBSCRIPTION_UPDATED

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
 * - Send email notifications
 */
async function handleOrderCreated(data: any) {
  const order = data.attributes;
  const orderId = data.id;

  console.log(`🛒 Processing order: ${orderId}`);

  // Extract metadata
  const productId = data.relationships?.product?.data?.id;
  const variantId = data.relationships?.variant?.data?.id;
  const userId = order.custom?.user_id || null;
  const planId = order.custom?.plan_id || null;

  if (!userId) {
    console.error('❌ No user_id in order metadata');
    return;
  }

  // Check if this is a subscription order
  const isSubscription = !!planId || data.relationships?.subscription?.data;

  if (isSubscription) {
    // Handle subscription purchase
    await handleSubscriptionPurchase(userId, orderId, productId, variantId, planId, order);
    return;
  }

  // Handle one-time purchase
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
    .maybeSingle();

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
  let enrollmentId = null;
  if (mapping.resourceType === 'course') {
    const enrollment = await createEnrollment(userId, mapping.resourceId, purchase.id, order);
    enrollmentId = enrollment?.id || null;
  }

  // 5. If it's an exam, log it
  if (mapping.resourceType === 'assessment') {
  console.log(`✅ Assessment entitlement granted for assessment: ${mapping.resourceId}`);
}

  // 6. Send email notifications
  await sendPaymentEmails(userId, {
    orderId,
    resourceTitle: mapping.resourceType === 'course' ? 'Course Purchase' : 'Assessment Purchase',
    resourceType: mapping.resourceType,
    resourceId: mapping.resourceId,
    amount: order.total || 0,
    currency: order.currency || 'USD',
    expiryDate: getExpiryForResourceType(mapping.resourceType),
  });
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
    .maybeSingle();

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

  // Extract data
  const status = subscription.status || 'active';
  const startedAt = subscription.started_at || new Date().toISOString();
  const endsAt = subscription.ends_at || null;
  const cancelledAt = subscription.cancelled_at || null;

  // Get order ID from subscription
  const orderId = data.relationships?.order?.data?.id;
  if (!orderId) {
    console.error('❌ No order ID in subscription');
    return;
  }

  // Get the purchase
  const { data: purchase } = await supabaseAdmin
    .from('academy_purchases')
    .select('user_id, product_id, metadata')
    .eq('transaction_reference', orderId)
    .maybeSingle();

  if (!purchase) {
    console.error(`❌ No purchase found for order: ${orderId}`);
    return;
  }

  // Get plan ID from purchase metadata or product
  const planId = purchase.metadata?.plan_id || null;

  // Get subscription plan details
  let planDetails = null;
  if (planId) {
    const { data: plan } = await supabaseAdmin
      .from('academy_subscription_plans')
      .select('id, max_assessments_per_month, max_courses_per_month, name')
      .eq('id', planId)
      .maybeSingle();

    if (plan) {
      planDetails = plan;
    }
  }

  // If no plan found, create a default plan entry
  if (!planDetails) {
    // Get product details to determine plan limits
    const { data: product } = await supabaseAdmin
      .from('academy_products')
      .select('resource_type, resource_id')
      .eq('id', purchase.product_id)
      .maybeSingle();

    planDetails = {
      id: planId || 'default',
      name: 'Premium Subscription',
      max_assessments_per_month: 5,
      max_courses_per_month: 0,
    };
  }

  // Check if subscription already exists
  const { data: existingSubscription } = await supabaseAdmin
    .from('academy_subscriptions')
    .select('id')
    .eq('payment_provider_subscription_id', subscriptionId)
    .maybeSingle();

  if (existingSubscription) {
    console.log(`✅ Subscription already exists: ${subscriptionId}`);
    return;
  }

  // Create subscription record
  const { data: newSubscription, error: subError } = await supabaseAdmin
    .from('academy_subscriptions')
    .insert({
      user_id: purchase.user_id,
      subscription_plan_id: planDetails.id,
      status: status,
      started_at: startedAt,
      expires_at: endsAt,
      payment_provider_subscription_id: subscriptionId,
      assessments_used_this_month: 0,
      assessments_limit: planDetails.max_assessments_per_month || 5,
      usage_reset_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (subError) {
    console.error('❌ Failed to create subscription:', subError);
    return;
  }

  console.log(`✅ Subscription created: ${subscriptionId}`);

  // Create entitlement for subscription
  await createSubscriptionEntitlement(purchase.user_id, planDetails, newSubscription.id);

  // Send subscription confirmation email
  await sendSubscriptionEmail(purchase.user_id, planDetails, subscriptionId);
}

/**
 * Handle SUBSCRIPTION_UPDATED event
 * This also handles subscription resumed (status changes to active)
 */
async function handleSubscriptionUpdated(data: any) {
  const subscription = data.attributes;
  const subscriptionId = data.id;
  console.log(`🔄 Processing subscription updated: ${subscriptionId}`);

  const status = subscription.status || 'active';
  const endsAt = subscription.ends_at || null;
  const cancelledAt = subscription.cancelled_at || null;

  // Check if this is a resume (status changed from cancelled/paused to active)
  const { data: existingSub } = await supabaseAdmin
    .from('academy_subscriptions')
    .select('status')
    .eq('payment_provider_subscription_id', subscriptionId)
    .maybeSingle();

  if (existingSub && existingSub.status !== 'active' && status === 'active') {
    console.log(`🔄 Subscription resumed: ${subscriptionId}`);
    // Handle subscription resume logic here if needed
  }

  await supabaseAdmin
    .from('academy_subscriptions')
    .update({
      status: status,
      expires_at: endsAt,
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);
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

/**
 * Handle SUBSCRIPTION_PAST_DUE event
 */
async function handleSubscriptionPastDue(data: any) {
  const subscriptionId = data.id;
  console.log(`🔄 Processing subscription past due: ${subscriptionId}`);

  await supabaseAdmin
    .from('academy_subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('payment_provider_subscription_id', subscriptionId);
}

// =============================================
// SUBSCRIPTION HELPER FUNCTIONS
// =============================================

/**
 * Handle subscription purchase (one-time payment for subscription)
 */
async function handleSubscriptionPurchase(
  userId: string,
  orderId: string,
  productId: string,
  variantId: string,
  planId: string | null,
  order: any
) {
  console.log(`🔄 Processing subscription purchase: ${orderId}`);

  // Create purchase record
  const { data: purchase, error: purchaseError } = await supabaseAdmin
    .from('academy_purchases')
    .insert({
      user_id: userId,
      product_id: productId,
      amount: order.total || 0,
      currency: order.currency || 'USD',
      payment_provider: 'lemon_squeezy',
      transaction_reference: orderId,
      status: 'completed',
      metadata: {
        lemon_squeezy_order_id: orderId,
        lemon_squeezy_product_id: productId,
        lemon_squeezy_variant_id: variantId,
        plan_id: planId,
        is_subscription: true,
        raw_data: order,
      },
    })
    .select()
    .single();

  if (purchaseError) {
    console.error('❌ Failed to create subscription purchase:', purchaseError);
    return;
  }

  console.log(`✅ Subscription purchase created: ${purchase.id}`);
}

/**
 * Create subscription entitlement
 */
async function createSubscriptionEntitlement(
  userId: string,
  planDetails: any,
  subscriptionId: string
) {
  // Create entitlement for the subscription
  const { data: entitlement, error: entitlementError } = await supabaseAdmin
    .from('academy_entitlements')
    .insert({
      user_id: userId,
      resource_type: 'subscription_plan',
      resource_id: planDetails.id,
      source: 'subscription',
      included_attempts: planDetails.max_assessments_per_month || 5,
      used_attempts: 0,
      is_active: true,
    })
    .select()
    .single();

  if (entitlementError) {
    console.error('❌ Failed to create subscription entitlement:', entitlementError);
    return;
  }

  console.log(`✅ Subscription entitlement created: ${entitlement.id}`);
}

// =============================================
// EMAIL NOTIFICATION FUNCTIONS
// =============================================

/**
 * Send payment confirmation emails
 */
async function sendPaymentEmails(
  userId: string,
  data: {
    orderId: string;
    resourceTitle: string;
    resourceType: string;
    resourceId: string;
    amount: number;
    currency: string;
    expiryDate: string | null;
  }
) {
  try {
    // Get user profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('full_name, email')
      .eq('id', userId)
      .maybeSingle();

    if (!profile) {
      console.error('❌ User profile not found for email notifications');
      return;
    }

    const userName = profile.full_name || 'User';
    const userEmail = profile.email;

    if (!userEmail) {
      console.error('❌ No email address for user:', userId);
      return;
    }

    const accessUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/academy`;
    const resourceTypeLabel = data.resourceType === 'course' ? 'Course' : 'Assessment';
    const features = data.resourceType === 'course' 
      ? [
          'Full course access',
          'Certificate of completion',
          'Practice quizzes',
          'Lifetime access',
        ]
      : [
          'Full assessment access',
          'Certificate on passing',
          'Multiple attempts included',
          'Detailed score report',
        ];

    // 1. Send payment confirmation email
    await sendPaymentConfirmationEmail({
      user_name: userName,
      user_email: userEmail,
      resource_title: data.resourceTitle,
      resource_type: data.resourceType === 'course' ? 'course' : 'assessment',
      amount: data.amount,
      currency: data.currency,
      transaction_id: data.orderId,
      access_url: accessUrl,
      expiry_date: data.expiryDate || undefined,
    });

    console.log(`✅ Payment confirmation email sent to ${userEmail}`);

    // 2. Send receipt email
    await sendReceiptEmail({
      user_name: userName,
      user_email: userEmail,
      resource_title: data.resourceTitle,
      resource_type: data.resourceType === 'course' ? 'course' : 'assessment',
      amount: data.amount,
      currency: data.currency,
      transaction_id: data.orderId,
      purchase_date: new Date().toISOString(),
      payment_method: 'Credit Card / Lemon Squeezy',
    });

    console.log(`✅ Receipt email sent to ${userEmail}`);

    // 3. Send access granted email
    await sendAccessGrantedEmail({
      user_name: userName,
      user_email: userEmail,
      resource_title: data.resourceTitle,
      resource_type: data.resourceType === 'course' ? 'course' : 'assessment',
      access_url: accessUrl,
      expiry_date: data.expiryDate || undefined,
      features: features,
    });

    console.log(`✅ Access granted email sent to ${userEmail}`);

  } catch (emailError) {
    console.error('❌ Failed to send email notifications:', emailError);
    // Don't fail the webhook if email fails
  }
}

/**
 * Send subscription confirmation email
 */
async function sendSubscriptionEmail(
  userId: string,
  planDetails: any,
  subscriptionId: string
) {
  try {
    // Get user profile
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('full_name, email')
      .eq('id', userId)
      .maybeSingle();

    if (!profile || !profile.email) {
      console.error('❌ User profile not found for subscription email');
      return;
    }

    const userName = profile.full_name || 'User';
    const userEmail = profile.email;

    // Send subscription confirmation email
    await sendAccessGrantedEmail({
      user_name: userName,
      user_email: userEmail,
      resource_title: `${planDetails.name || 'Premium'} Subscription`,
      resource_type: 'subscription',
      access_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/academy`,
      expiry_date: undefined,
      features: [
        `${planDetails.max_assessments_per_month || 5} assessments per month`,
        'Premium course access',
        'Certificate on completion',
        'Priority support',
      ],
    });

    console.log(`✅ Subscription confirmation email sent to ${userEmail}`);

  } catch (emailError) {
    console.error('❌ Failed to send subscription email:', emailError);
  }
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
    .maybeSingle();

  if (existing) {
    console.log(`✅ User already enrolled in course: ${courseId}`);
    return existing;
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
    return null;
  }

  console.log(`✅ Enrollment created: ${data.id}`);
  return data;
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

// =============================================
// ROUTE CONFIG
// =============================================

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';