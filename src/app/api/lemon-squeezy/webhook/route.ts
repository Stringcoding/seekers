// src/app/api/lemon-squeezy/webhook/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createHmac, timingSafeEqual } from 'crypto';

// =============================================
// TYPES
// =============================================

interface LemonSqueezyWebhookPayload {
  meta: {
    event_name: string;
    custom_data: Record<string, any>;
    test_mode: boolean;
    webhook_id: string;
    webhook_url: string;
    sent_at: string;
  };
  data: {
    id: string;
    type: string;
    attributes: {
      status: 'paid' | 'pending' | 'failed' | 'refunded' | 'expired';
      total: number;
      subtotal: number;
      tax: number;
      currency: string;
      user_email: string;
      user_name: string;
      user_phone: string | null;
      product_id: string;
      variant_id: string;
      first_order_item: {
        product_id: string;
        variant_id: string;
        quantity: number;
        price: number;
        name: string;
      };
      created_at: string;
      updated_at: string;
      completed_at: string | null;
      refunded_at: string | null;
    };
  };
  included?: Array<{
    type: string;
    id: string;
    attributes: Record<string, any>;
  }>;
}

interface WebhookResponse {
  success: boolean;
  message: string;
  enrollment_id?: string;
  user_id?: string;
  course_id?: string;
  order_id?: string;
  error?: string;
}

// =============================================
// CONSTANTS
// =============================================

const DEFAULT_ENROLLMENT_DAYS = 90;
const WEBHOOK_EVENTS = {
  ORDER_CREATED: 'order_created',
  ORDER_REFUNDED: 'order_refunded',
  ORDER_FAILED: 'order_failed',
  SUBSCRIPTION_CREATED: 'subscription_created',
  SUBSCRIPTION_CANCELLED: 'subscription_cancelled',
  SUBSCRIPTION_EXPIRED: 'subscription_expired',
} as const;

type WebhookEvent = typeof WEBHOOK_EVENTS[keyof typeof WEBHOOK_EVENTS];

// =============================================
// HELPERS
// =============================================

function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;

  try {
    const hmac = createHmac('sha256', secret);
    const digest = hmac.update(payload).digest('hex');
    return timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
  } catch {
    return false;
  }
}

function getExpiryDate(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + DEFAULT_ENROLLMENT_DAYS);
  return expiry;
}

function generateEnrollmentNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ENR-${timestamp.slice(-4)}-${random}`;
}

// =============================================
// EVENT HANDLERS
// =============================================

async function handleOrderCreated(
  payload: LemonSqueezyWebhookPayload,
  supabase: any
): Promise<WebhookResponse> {
  const startTime = Date.now();
  const { data } = payload;
  const order = data.attributes;
  const customData = payload.meta.custom_data || {};
  const userEmail = order.user_email?.toLowerCase() || customData.user_email;

  console.log(`🔄 Processing order ${data.id} for ${userEmail}`);

  // Validate required data
  if (!userEmail) {
    console.error('❌ No user email found in order');
    return {
      success: false,
      message: 'No user email found',
      error: 'MISSING_EMAIL',
    };
  }

  // Find user by email
  let { data: user, error: userError } = await supabase
    .from('profiles')
    .select('id, full_name, email, avatar_url')
    .eq('email', userEmail)
    .single();

  // If user doesn't exist, try to create one (for guest checkout)
  if (userError || !user) {
    console.log(`ℹ️ User not found for ${userEmail}, creating profile...`);

    // Check if user exists in auth
    const { data: authUser, error: authError } = await supabase.auth.admin
      .getUserByEmail(userEmail);

    if (authError || !authUser) {
      console.error(`❌ Auth user not found for ${userEmail}`);
      return {
        success: false,
        message: 'User not found',
        error: 'USER_NOT_FOUND',
      };
    }

    // Create profile
    const { data: newUser, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: authUser.user.id,
        full_name: order.user_name || customData.user_name || 'Guest',
        email: userEmail,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ Failed to create user profile:', createError);
      return {
        success: false,
        message: 'Failed to create user profile',
        error: 'PROFILE_CREATION_FAILED',
      };
    }

    user = newUser;
    console.log(`✅ Created profile for ${userEmail}`);
  }

  // Get product ID from order or custom data
  const productId =
    order.first_order_item?.product_id ||
    customData.product_id ||
    order.product_id;

  if (!productId) {
    console.error('❌ No product ID found in order');
    return {
      success: false,
      message: 'No product ID found',
      error: 'MISSING_PRODUCT_ID',
    };
  }

  // ✅ FIX 1: Change const to let for course
  let course: any = null;
  let foundCourse = false;

  // Find course by Lemon Squeezy product ID
  const { data: courseData, error: courseError } = await supabase
    .from('academy_courses')
    .select('id, title, slug, price_amount, price_type, level, category')
    .eq('lemon_squeezy_product_id', productId)
    .single();

  if (courseData && !courseError) {
    course = courseData;
    foundCourse = true;
  }

  if (!foundCourse) {
    // Try to find by variant ID
    const variantId = order.variant_id || order.first_order_item?.variant_id;
    if (variantId) {
      const { data: variantCourse, error: variantError } = await supabase
        .from('academy_courses')
        .select('id, title, slug, price_amount, price_type, level, category')
        .eq('lemon_squeezy_variant_id', variantId)
        .single();

      if (variantCourse && !variantError) {
        course = variantCourse;
        foundCourse = true;
      }
    }

    if (!foundCourse) {
      console.error(`❌ Course not found for product ID: ${productId}`);
      return {
        success: false,
        message: 'Course not found',
        error: 'COURSE_NOT_FOUND',
      };
    }
  }

  // Check if already enrolled
  const { data: existingEnrollment, error: checkError } = await supabase
    .from('academy_enrollments')
    .select('id, status, expires_at, progress, completed_lessons')
    .eq('user_id', user.id)
    .eq('course_id', course.id)
    .single();

  let enrollmentId: string | undefined;
  const expiryDate = getExpiryDate();

  if (existingEnrollment) {
    // Update existing enrollment (renew or reactivate)
    const updateData: any = {
      status: 'active',
      expires_at: expiryDate.toISOString(),
      payment_status: 'paid',
      amount_paid: order.total || order.subtotal || 0,
      payment_id: data.id,
      updated_at: new Date().toISOString(),
    };

    // If expired or dropped, reset progress
    if (existingEnrollment.status === 'expired' || existingEnrollment.status === 'dropped') {
      updateData.progress = 0;
      updateData.completed_lessons = [];
    }

    const { data: updated, error: updateError } = await supabase
      .from('academy_enrollments')
      .update(updateData)
      .eq('id', existingEnrollment.id)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Failed to update enrollment:', updateError);
      return {
        success: false,
        message: 'Failed to update enrollment',
        error: 'ENROLLMENT_UPDATE_FAILED',
      };
    }
    enrollmentId = updated.id;
    console.log(`✅ Enrollment renewed for ${userEmail} in ${course.title}`);
  } else {
    // Create new enrollment
    const enrollmentNumber = generateEnrollmentNumber();

    const { data: newEnrollment, error: insertError } = await supabase
      .from('academy_enrollments')
      .insert({
        user_id: user.id,
        course_id: course.id,
        status: 'active',
        progress: 0,
        completed_lessons: [],
        expires_at: expiryDate.toISOString(),
        payment_status: 'paid',
        amount_paid: order.total || order.subtotal || 0,
        payment_id: data.id,
        enrollment_number: enrollmentNumber,
        enrolled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error('❌ Failed to create enrollment:', insertError);
      return {
        success: false,
        message: 'Failed to create enrollment',
        error: 'ENROLLMENT_CREATION_FAILED',
      };
    }
    enrollmentId = newEnrollment.id;
    console.log(`✅ New enrollment created for ${userEmail} in ${course.title}`);
  }

  // Update course enrolled count
  const { count: totalEnrollments } = await supabase
    .from('academy_enrollments')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', course.id)
    .eq('status', 'active');

  await supabase
    .from('academy_courses')
    .update({
      enrolled_count: totalEnrollments || 0,
      updated_at: new Date().toISOString(),
    })
    .eq('id', course.id);

  // Save order record
  const orderData = {
    user_id: user.id,
    course_id: course.id,
    order_id: data.id,
    variant_id: order.variant_id || order.first_order_item?.variant_id,
    product_id: productId,
    status: 'paid',
    amount: order.total || order.subtotal || 0,
    currency: order.currency || 'USD',
    customer_email: userEmail,
    customer_name: order.user_name || customData.user_name || user.full_name,
    metadata: {
      ...customData,
      webhook_event: payload.meta.event_name,
      processed_at: new Date().toISOString(),
      webhook_id: payload.meta.webhook_id,
      test_mode: payload.meta.test_mode,
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { error: orderError } = await supabase
    .from('academy_orders')
    .insert(orderData);

  if (orderError) {
    console.error('⚠️ Failed to save order record:', orderError);
    // Don't fail the webhook for order record failure
  }

  // Track user activity
  await supabase
    .from('user_activity')
    .insert({
      user_id: user.id,
      action_type: 'course_enrolled',
      entity_type: 'academy_course',
      entity_id: course.id,
      metadata: {
        payment_id: data.id,
        amount: order.total || order.subtotal,
        currency: order.currency,
        source: 'lemon_squeezy',
        enrollment_id: enrollmentId,
        order_id: data.id,
        webhook_id: payload.meta.webhook_id,
      },
      created_at: new Date().toISOString(),
    });

  const duration = Date.now() - startTime;
  console.log(`✅ Webhook processed in ${duration}ms for ${userEmail}`);

  return {
    success: true,
    message: 'Order processed successfully',
    enrollment_id: enrollmentId,
    user_id: user.id,
    course_id: course.id,
    order_id: data.id,
  };
}

async function handleOrderRefunded(
  payload: LemonSqueezyWebhookPayload,
  supabase: any
): Promise<WebhookResponse> {
  const { data } = payload;
  const order = data.attributes;
  const userEmail = order.user_email?.toLowerCase();

  console.log(`🔄 Processing refund for order ${data.id}`);

  if (!userEmail) {
    console.error('❌ No user email found for refund');
    return {
      success: false,
      message: 'No user email found',
      error: 'MISSING_EMAIL',
    };
  }

  // Find user
  const { data: user, error: userError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', userEmail)
    .single();

  if (userError || !user) {
    console.error(`❌ User not found for email: ${userEmail}`);
    return {
      success: false,
      message: 'User not found',
      error: 'USER_NOT_FOUND',
    };
  }

  // ✅ FIX 2: Change const to let for enrollment
  let enrollment: any = null;
  let foundEnrollment = false;

  // Find enrollment by payment_id
  const { data: enrollmentData, error: enrollError } = await supabase
    .from('academy_enrollments')
    .select('id, course_id, user_id')
    .eq('payment_id', data.id)
    .single();

  if (enrollmentData && !enrollError) {
    enrollment = enrollmentData;
    foundEnrollment = true;
  }

  if (!foundEnrollment) {
    // Try to find by user_id and order
    const { data: userEnrollment, error: userEnrollError } = await supabase
      .from('academy_enrollments')
      .select('id, course_id, user_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (userEnrollment && !userEnrollError) {
      enrollment = userEnrollment;
      foundEnrollment = true;
    }

    if (!foundEnrollment) {
      console.error(`❌ No enrollment found for refund`);
      return {
        success: false,
        message: 'No enrollment found',
        error: 'ENROLLMENT_NOT_FOUND',
      };
    }
  }

  // Update enrollment
  const { error: updateError } = await supabase
    .from('academy_enrollments')
    .update({
      status: 'dropped',
      payment_status: 'refunded',
      updated_at: new Date().toISOString(),
      refunded_at: new Date().toISOString(),
    })
    .eq('id', enrollment.id);

  if (updateError) {
    console.error('❌ Failed to update enrollment for refund:', updateError);
    return {
      success: false,
      message: 'Failed to process refund',
      error: 'ENROLLMENT_UPDATE_FAILED',
    };
  }

  // Update order record
  await supabase
    .from('academy_orders')
    .update({
      status: 'refunded',
      updated_at: new Date().toISOString(),
      refunded_at: new Date().toISOString(),
    })
    .eq('order_id', data.id);

  // Track refund activity
  await supabase
    .from('user_activity')
    .insert({
      user_id: user.id,
      action_type: 'course_refunded',
      entity_type: 'academy_course',
      entity_id: enrollment.course_id,
      metadata: {
        payment_id: data.id,
        amount: order.total || order.subtotal,
        currency: order.currency,
        source: 'lemon_squeezy',
        enrollment_id: enrollment.id,
        order_id: data.id,
      },
      created_at: new Date().toISOString(),
    });

  console.log(`✅ Refund processed for order ${data.id}`);

  return {
    success: true,
    message: 'Refund processed successfully',
    enrollment_id: enrollment.id,
    user_id: user.id,
    course_id: enrollment.course_id,
    order_id: data.id,
  };
}

async function handleOrderFailed(
  payload: LemonSqueezyWebhookPayload,
  supabase: any
): Promise<WebhookResponse> {
  const { data } = payload;
  const order = data.attributes;
  const userEmail = order.user_email?.toLowerCase();

  console.log(`🔄 Processing failed order ${data.id}`);

  if (!userEmail) {
    return {
      success: false,
      message: 'No user email found',
      error: 'MISSING_EMAIL',
    };
  }

  // Update order status if exists
  await supabase
    .from('academy_orders')
    .update({
      status: 'failed',
      updated_at: new Date().toISOString(),
      metadata: {
        failed_at: new Date().toISOString(),
        webhook_id: payload.meta.webhook_id,
      },
    })
    .eq('order_id', data.id);

  console.log(`✅ Failed order recorded for ${userEmail}`);

  return {
    success: true,
    message: 'Failed order processed',
    order_id: data.id,
  };
}

// =============================================
// MAIN WEBHOOK HANDLER
// =============================================

export async function POST(request: NextRequest): Promise<NextResponse> {
  const requestId = crypto.randomUUID();
  console.log(`📨 Webhook request ${requestId} started`);

  try {
    // Get raw payload and signature
    const payload = await request.text();
    const signature = request.headers.get('x-signature');
    const webhookId = request.headers.get('x-webhook-id');
    const webhookTimestamp = request.headers.get('x-webhook-timestamp');

    console.log(`📋 Webhook headers:`, {
      webhook_id: webhookId,
      timestamp: webhookTimestamp,
      has_signature: !!signature,
    });

    // Validate webhook secret
    const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    if (!secret) {
      console.error('❌ Webhook secret not configured');
      return NextResponse.json(
        { success: false, error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    // Verify signature
    if (!verifyWebhookSignature(payload, signature, secret)) {
      console.error(`❌ ${requestId} - Invalid webhook signature`);
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse payload
    let parsedPayload: LemonSqueezyWebhookPayload;
    try {
      parsedPayload = JSON.parse(payload);
    } catch (parseError) {
      console.error(`❌ ${requestId} - Failed to parse webhook payload:`, parseError);
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    const eventName = parsedPayload.meta.event_name;
    const testMode = parsedPayload.meta.test_mode;

    console.log(`📨 ${requestId} - Received webhook event: ${eventName}${testMode ? ' (TEST MODE)' : ''}`);

    // Create Supabase client
    const supabase = await createClient();

    // Handle different event types
    let result: WebhookResponse;

    try {
      switch (eventName) {
        case WEBHOOK_EVENTS.ORDER_CREATED:
          result = await handleOrderCreated(parsedPayload, supabase);
          break;
        case WEBHOOK_EVENTS.ORDER_REFUNDED:
          result = await handleOrderRefunded(parsedPayload, supabase);
          break;
        case WEBHOOK_EVENTS.ORDER_FAILED:
          result = await handleOrderFailed(parsedPayload, supabase);
          break;
        default:
          console.log(`ℹ️ ${requestId} - Unhandled webhook event: ${eventName}`);
          result = {
            success: true,
            message: `Event ${eventName} received but not processed`,
          };
      }
    } catch (handlerError: any) {
      console.error(`❌ ${requestId} - Handler error:`, handlerError);
      result = {
        success: false,
        message: 'Handler error',
        error: handlerError.message || 'INTERNAL_ERROR',
      };
    }

    // Always return 200 to prevent retries
    return NextResponse.json(result, { status: 200 });

  } catch (error: any) {
    console.error(`❌ ${requestId} - Webhook processing error:`, error);

    // Return 200 to prevent retries for any processing error
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Webhook processing failed',
        request_id: requestId,
      },
      { status: 200 }
    );
  }
}

// =============================================
// HEALTH CHECK
// =============================================

export async function GET(request: NextRequest): Promise<NextResponse> {
  const env = process.env.NODE_ENV || 'development';
  const hasSecret = !!process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

  return NextResponse.json({
    status: 'healthy',
    service: 'Lemon Squeezy Webhook',
    timestamp: new Date().toISOString(),
    environment: env,
    configuration: {
      webhook_secret_configured: hasSecret,
      api_key_configured: !!process.env.NEXT_PUBLIC_LEMON_SQUEEZY_API_KEY,
      store_id_configured: !!process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID,
    },
    webhook: {
      id: request.headers.get('x-webhook-id') || 'N/A',
      events: Object.values(WEBHOOK_EVENTS),
    },
  });
}

// =============================================
// OPTIONS: CORS Preflight
// =============================================

export async function OPTIONS(): Promise<NextResponse> {
  return NextResponse.json(
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-signature, x-webhook-id, x-webhook-timestamp',
        'Access-Control-Max-Age': '86400',
      },
    }
  );
}