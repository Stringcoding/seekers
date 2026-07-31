// src/app/api/lemon-squeezy/create-checkout/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createHmac, timingSafeEqual } from 'crypto';

// =============================================
// TYPES
// =============================================

interface CheckoutRequest {
  variantId: string;
  productId: string;
  customerEmail: string;
  customerName: string;
  returnUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
  quantity?: number;
  discountCode?: string;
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

interface CheckoutResponse {
  success: boolean;
  url?: string;
  checkout_id?: string;
  expires_at?: string;
  error?: string;
  details?: any;
}

// =============================================
// CONSTANTS
// =============================================

const LEMON_SQUEEZY_API_URL = 'https://api.lemonsqueezy.com/v1';

// =============================================
// VALIDATION
// =============================================

function validateCheckoutRequest(body: any): body is CheckoutRequest {
  return (
    body &&
    typeof body.variantId === 'string' &&
    body.variantId.length > 0 &&
    typeof body.customerEmail === 'string' &&
    body.customerEmail.length > 0 &&
    body.customerEmail.includes('@')
  );
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// =============================================
// MAIN HANDLERS
// =============================================

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Parse request body
    const body = await request.json();

    // Validate request
    if (!validateCheckoutRequest(body)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request. Missing required fields: variantId and customerEmail are required.',
        },
        { status: 400 }
      );
    }

    const {
      variantId,
      productId,
      customerEmail,
      customerName,
      returnUrl,
      cancelUrl,
      metadata,
      quantity = 1,
      discountCode,
      billingAddress,
    } = body;

    // Validate email
    if (!validateEmail(customerEmail)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email address provided.',
        },
        { status: 400 }
      );
    }

    // Validate URLs
    if (returnUrl && !validateUrl(returnUrl)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid return URL provided.',
        },
        { status: 400 }
      );
    }

    if (cancelUrl && !validateUrl(cancelUrl)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid cancel URL provided.',
        },
        { status: 400 }
      );
    }

    // Validate environment variables
    const apiKey = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_API_KEY;
    if (!apiKey) {
      console.error('❌ Lemon Squeezy API key not configured');
      return NextResponse.json(
        {
          success: false,
          error: 'Payment service not configured. Please contact support.',
        },
        { status: 503 }
      );
    }

    const storeId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID;
    if (!storeId) {
      console.error('❌ Lemon Squeezy Store ID not configured');
      return NextResponse.json(
        {
          success: false,
          error: 'Payment service not configured. Please contact support.',
        },
        { status: 503 }
      );
    }

    // Get user from Supabase
    const supabase = await createClient();
    let userId = null;
    let userProfile = null;

    try {
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('email', customerEmail)
        .single();

      if (userData && !userError) {
        userId = userData.id;
        userProfile = userData;
      }
    } catch (error) {
      // User might not exist yet, that's okay
      console.log('ℹ️ User not found in profiles, continuing with guest checkout');
    }

    // Build checkout data
    const checkoutData: any = {
      email: customerEmail,
      name: customerName || userProfile?.full_name || 'Customer',
      custom: {
        ...metadata,
        user_id: userId,
        user_email: customerEmail,
        user_name: customerName || userProfile?.full_name || 'Customer',
        product_id: productId || null,
        variant_id: variantId,
        timestamp: new Date().toISOString(),
        platform: 'AI Seeker Academy',
        source: 'checkout',
      },
    };

    // Add billing address if provided
    if (billingAddress) {
      checkoutData.billing_address = {
        name: billingAddress.name || customerName || 'Customer',
        email: billingAddress.email || customerEmail,
        country: billingAddress.country || '',
        address: billingAddress.address || '',
        city: billingAddress.city || '',
        state: billingAddress.state || '',
        zip: billingAddress.zip || '',
      };
    }

    // Build product options
    const productOptions: any = {
      redirect_url: returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/academy`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_APP_URL}/academy`,
      receipt_button_text: 'Go to Course',
      receipt_thank_you_note: 'Thank you for enrolling! Your course access has been granted. 🎉',
      receipt_link_text: 'Access Your Course',
      receipt_link_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/academy`,
    };

    // Build checkout options
    const checkoutOptions: any = {
      embed: false,
      media: true,
      logo: true,
      desc: true,
      discount: true,
      dark: false,
      button_color: '#7C3AED',
      button_text: 'Complete Enrollment',
    };

    // Prepare request payload
    const payload = {
      data: {
        type: 'checkouts',
        attributes: {
          checkout_data: checkoutData,
          product_options: productOptions,
          checkout_options: checkoutOptions,
          expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes
          discount_code: discountCode || null,
          quantity: quantity || 1,
        },
        relationships: {
          variant: {
            data: {
              type: 'variants',
              id: variantId,
            },
          },
          store: {
            data: {
              type: 'stores',
              id: storeId,
            },
          },
        },
      },
    };

    // Create checkout with Lemon Squeezy
    const checkoutResponse = await fetch(`${LEMON_SQUEEZY_API_URL}/checkouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.api+json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const responseData = await checkoutResponse.json();

    // Log API response time
    const duration = Date.now() - startTime;
    console.log(`⏱️ Lemon Squeezy API response time: ${duration}ms`);

    if (!checkoutResponse.ok) {
      console.error('❌ Lemon Squeezy API error:', {
        status: checkoutResponse.status,
        data: responseData,
      });

      let errorMessage = 'Failed to create checkout. Please try again.';
      
      // Handle specific error cases
      if (checkoutResponse.status === 404) {
        errorMessage = 'Product or variant not found. Please contact support.';
      } else if (checkoutResponse.status === 422) {
        errorMessage = 'Invalid checkout data. Please check your product configuration.';
        // Log validation errors
        if (responseData.errors) {
          console.error('Validation errors:', responseData.errors);
          errorMessage += ` ${responseData.errors.map((e: any) => e.detail).join(' ')}`;
        }
      } else if (checkoutResponse.status === 429) {
        errorMessage = 'Too many requests. Please try again in a moment.';
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          details: responseData,
        },
        { status: checkoutResponse.status }
      );
    }

    // Extract checkout data
    const checkoutId = responseData.data.id;
    const checkoutUrl = responseData.data.attributes.url;
    const expiresAt = responseData.data.attributes.expires_at;

    // Log success
    console.log(`✅ Checkout created: ${checkoutId} for ${customerEmail}`);

    // Store checkout reference in database for tracking
    try {
      await supabase
        .from('academy_orders')
        .insert({
          order_id: checkoutId,
          user_id: userId,
          user_email: customerEmail,
          variant_id: variantId,
          product_id: productId || null,
          status: 'pending',
          amount: 0, // Will be updated via webhook
          metadata: {
            ...metadata,
            customer_name: customerName,
            checkout_url: checkoutUrl,
            expires_at: expiresAt,
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
    } catch (dbError) {
      // Non-critical, log but don't fail
      console.warn('⚠️ Failed to store checkout record:', dbError);
    }

    return NextResponse.json({
      success: true,
      url: checkoutUrl,
      checkout_id: checkoutId,
      expires_at: expiresAt,
    });

  } catch (error: any) {
    // Log full error
    console.error('❌ Error creating Lemon Squeezy checkout:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    // Determine if it's a known error type
    let statusCode = 500;
    let errorMessage = 'An unexpected error occurred. Please try again.';

    if (error.name === 'SyntaxError') {
      statusCode = 400;
      errorMessage = 'Invalid request format.';
    } else if (error.name === 'FetchError') {
      statusCode = 503;
      errorMessage = 'Payment service temporarily unavailable. Please try again.';
    }

    const duration = Date.now() - startTime;
    console.error(`❌ Checkout creation failed after ${duration}ms`);

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        reference: `ERR_${Date.now()}`,
      },
      { status: statusCode }
    );
  }
}

// =============================================
// GET: Verify Checkout Status
// =============================================

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');
    const orderId = searchParams.get('order_id');

    if (!checkoutId && !orderId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Checkout ID or Order ID required',
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_API_KEY;
    if (!apiKey) {
      console.error('❌ Lemon Squeezy API key not configured');
      return NextResponse.json(
        {
          success: false,
          error: 'Payment service not configured.',
        },
        { status: 503 }
      );
    }

    // If order_id is provided, get checkout_id from database
    let checkoutIdToFetch = checkoutId;
    let userId = null;

    if (orderId && !checkoutId) {
      const supabase = await createClient();
      const { data: orderData } = await supabase
        .from('academy_orders')
        .select('order_id, user_id')
        .eq('order_id', orderId)
        .single();

      if (orderData) {
        checkoutIdToFetch = orderData.order_id;
        userId = orderData.user_id;
      } else {
        return NextResponse.json(
          {
            success: false,
            error: 'Order not found.',
          },
          { status: 404 }
        );
      }
    }

    if (!checkoutIdToFetch) {
      return NextResponse.json(
        {
          success: false,
          error: 'Checkout ID required.',
        },
        { status: 400 }
      );
    }

    // Fetch checkout status from Lemon Squeezy
    const response = await fetch(`${LEMON_SQUEEZY_API_URL}/checkouts/${checkoutIdToFetch}`, {
      headers: {
        'Accept': 'application/vnd.api+json',
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    const duration = Date.now() - startTime;
    console.log(`⏱️ Checkout status API response time: ${duration}ms`);

    if (!response.ok) {
      console.error('❌ Failed to fetch checkout status:', {
        status: response.status,
        checkoutId: checkoutIdToFetch,
      });
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch checkout status.',
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const checkoutStatus = data.data.attributes.status;

    // Log status check
    console.log(`ℹ️ Checkout ${checkoutIdToFetch} status: ${checkoutStatus}`);

    return NextResponse.json({
      success: true,
      checkout_id: checkoutIdToFetch,
      status: checkoutStatus,
      url: data.data.attributes.url,
      expires_at: data.data.attributes.expires_at,
      is_completed: checkoutStatus === 'completed' || checkoutStatus === 'paid',
      is_expired: checkoutStatus === 'expired',
      user_id: userId,
    });

  } catch (error: any) {
    console.error('❌ Error fetching checkout status:', error);
    const duration = Date.now() - startTime;
    console.error(`❌ Status check failed after ${duration}ms`);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch checkout status.',
      },
      { status: 500 }
    );
  }
}

// =============================================
// OPTIONS: CORS Preflight
// =============================================

export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    }
  );
}