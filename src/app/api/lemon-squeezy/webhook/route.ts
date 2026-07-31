// src/app/api/lemon-squeezy/webhook/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// =============================================
// TYPES
// =============================================

interface LemonSqueezyWebhookPayload {
  meta: {
    event_name: string;
    custom_data: Record<string, any>;
    test_mode: boolean;
  };
  data: {
    id: string;
    type: string;
    attributes: {
      status: string;
      total: number;
      currency: string;
      user_email: string;
      user_name: string;
      product_id: string;
      variant_id: string;
      first_order_item: {
        product_id: string;
        variant_id: string;
        quantity: number;
      };
      created_at: string;
      updated_at: string;
    };
  };
}

// =============================================
// HELPERS
// =============================================

async function handleOrderCreated(payload: LemonSqueezyWebhookPayload, supabase: any) {
  const { data } = payload;
  const order = data.attributes;
  const customData = payload.meta.custom_data || {};
  const userEmail = order.user_email;

  console.log(`🔄 Processing order ${data.id} for ${userEmail}`);

  // Find user by email
  const { data: user, error: userError } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .eq('email', userEmail)
    .single();

  if (userError || !user) {
    console.error(`❌ User not found for email: ${userEmail}`);
    // Try to create user if not found (for guests)
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    );
  }

  // Find course by Lemon Squeezy product ID
  const productId = order.first_order_item?.product_id;
  const { data: course, error: courseError } = await supabase
    .from('academy_courses')
    .select('id, title, price_amount')
    .eq('lemon_squeezy_product_id', productId)
    .single();

  if (courseError || !course) {
    console.error(`❌ Course not found for product ID: ${productId}`);
    return NextResponse.json(
      { success: false, error: 'Course not found' },
      { status: 404 }
    );
  }

  // Check if already enrolled
  const { data: existingEnrollment, error: checkError } = await supabase
    .from('academy_enrollments')
    .select('id, status, expires_at')
    .eq('user_id', user.id)
    .eq('course_id', course.id)
    .single();

  let enrollmentResult;

  if (existingEnrollment) {
    // Update existing enrollment (renew or reactivate)
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 3 months
    
    const { data: updated, error: updateError } = await supabase
      .from('academy_enrollments')
      .update({
        status: 'active',
        expires_at: expiresAt.toISOString(),
        payment_status: 'paid',
        amount_paid: order.total,
        payment_id: data.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingEnrollment.id)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Failed to update enrollment:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update enrollment' },
        { status: 500 }
      );
    }
    enrollmentResult = updated;
    console.log(`✅ Enrollment renewed for ${userEmail} in ${course.title}`);
  } else {
    // Create new enrollment
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 3 months
    
    const { data: newEnrollment, error: insertError } = await supabase
      .from('academy_enrollments')
      .insert({
        user_id: user.id,
        course_id: course.id,
        status: 'active',
        expires_at: expiresAt.toISOString(),
        payment_status: 'paid',
        amount_paid: order.total,
        payment_id: data.id,
        enrolled_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error('❌ Failed to create enrollment:', insertError);
      return NextResponse.json(
        { success: false, error: 'Failed to create enrollment' },
        { status: 500 }
      );
    }
    enrollmentResult = newEnrollment;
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
  const { error: orderError } = await supabase
    .from('academy_orders')
    .insert({
      user_id: user.id,
      course_id: course.id,
      order_id: data.id,
      variant_id: order.variant_id,
      product_id: productId,
      status: 'paid',
      amount: order.total,
      currency: order.currency,
      customer_email: userEmail,
      customer_name: order.user_name || user.full_name,
      metadata: {
        ...customData,
        webhook_event: payload.meta.event_name,
        processed_at: new Date().toISOString(),
      },
    });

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
        amount: order.total,
        currency: order.currency,
        source: 'lemon_squeezy',
        enrollment_id: enrollmentResult?.id,
      },
    });

  console.log(`✅ Webhook processed successfully for ${userEmail}`);

  return NextResponse.json({
    success: true,
    message: 'Order processed successfully',
    enrollment_id: enrollmentResult?.id,
    user_id: user.id,
    course_id: course.id,
  });
}

async function handleOrderRefunded(payload: LemonSqueezyWebhookPayload, supabase: any) {
  const { data } = payload;
  const order = data.attributes;
  const userEmail = order.user_email;

  console.log(`🔄 Processing refund for order ${data.id}`);

  // Find user by email
  const { data: user, error: userError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', userEmail)
    .single();

  if (userError || !user) {
    console.error(`❌ User not found for email: ${userEmail}`);
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    );
  }

  // Update enrollment
  const { error: updateError } = await supabase
    .from('academy_enrollments')
    .update({
      payment_status: 'refunded',
      status: 'dropped',
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id)
    .eq('payment_id', data.id);

  if (updateError) {
    console.error('❌ Failed to update enrollment for refund:', updateError);
    return NextResponse.json(
      { success: false, error: 'Failed to process refund' },
      { status: 500 }
    );
  }

  // Update order record
  await supabase
    .from('academy_orders')
    .update({
      status: 'refunded',
      updated_at: new Date().toISOString(),
    })
    .eq('order_id', data.id);

  // Track refund activity
  await supabase
    .from('user_activity')
    .insert({
      user_id: user.id,
      action_type: 'course_refunded',
      entity_type: 'academy_course',
      metadata: {
        payment_id: data.id,
        amount: order.total,
        currency: order.currency,
        source: 'lemon_squeezy',
      },
    });

  console.log(`✅ Refund processed successfully for order ${data.id}`);

  return NextResponse.json({
    success: true,
    message: 'Refund processed successfully',
  });
}

// =============================================
// MAIN WEBHOOK HANDLER
// =============================================

export async function POST(request: NextRequest) {
  try {
    // Get raw payload
    const payload = await request.text();
    const signature = request.headers.get('x-signature');

    // Validate webhook secret
    const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    if (!secret) {
      console.error('❌ Webhook secret not configured');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    // Verify signature
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(payload).digest('hex');
    
    if (!crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature || ''))) {
      console.error('❌ Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse payload
    const parsedPayload: LemonSqueezyWebhookPayload = JSON.parse(payload);
    const eventName = parsedPayload.meta.event_name;

    console.log(`📨 Received webhook event: ${eventName}`);

    // Create Supabase client
    const supabase = await createClient();

    // Handle different event types
    let result;
    switch (eventName) {
      case 'order_created':
        result = await handleOrderCreated(parsedPayload, supabase);
        break;
      case 'order_refunded':
        result = await handleOrderRefunded(parsedPayload, supabase);
        break;
      default:
        console.log(`ℹ️ Unhandled webhook event: ${eventName}`);
        return NextResponse.json({
          success: true,
          message: `Event ${eventName} received but not processed`,
        });
    }

    return result;

  } catch (error: any) {
    console.error('❌ Webhook processing error:', error);
    
    // Return 200 to prevent retries for parse errors
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Webhook processing failed' 
      },
      { status: 200 }
    );
  }
}

// Health check endpoint
export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: 'healthy',
    service: 'Lemon Squeezy Webhook',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
}