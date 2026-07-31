// src/app/api/lemon-squeezy/create-checkout/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface CheckoutRequest {
  variantId: string;
  productId: string;
  customerEmail: string;
  customerName: string;
  returnUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutRequest = await request.json();
    const { 
      variantId, 
      productId, 
      customerEmail, 
      customerName, 
      returnUrl, 
      cancelUrl, 
      metadata 
    } = body;

    // Validate required fields
    if (!variantId || !customerEmail) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: variantId and customerEmail are required' 
        },
        { status: 400 }
      );
    }

    // Validate environment variables
    const apiKey = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_API_KEY;
    if (!apiKey) {
      console.error('Lemon Squeezy API key not configured');
      return NextResponse.json(
        { success: false, error: 'Payment service not configured' },
        { status: 500 }
      );
    }

    const storeId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID;
    if (!storeId) {
      console.error('Lemon Squeezy Store ID not configured');
      return NextResponse.json(
        { success: false, error: 'Payment service not configured' },
        { status: 500 }
      );
    }

    // Get user from Supabase if email matches
    const supabase = await createClient();
    let userId = null;
    
    if (customerEmail) {
      const { data: userData } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', customerEmail)
        .single();
      
      if (userData) {
        userId = userData.id;
      }
    }

    // Create checkout URL with Lemon Squeezy
    const checkoutResponse = await fetch(
      'https://api.lemonsqueezy.com/v1/checkouts',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.api+json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          data: {
            type: 'checkouts',
            attributes: {
              checkout_data: {
                email: customerEmail,
                name: customerName || 'Customer',
                custom: {
                  ...metadata,
                  user_id: userId,
                  timestamp: new Date().toISOString(),
                },
              },
              product_options: {
                redirect_url: returnUrl,
                cancel_url: cancelUrl,
                receipt_button_text: 'Go to Course',
                receipt_thank_you_note: 'Thank you for enrolling! Your course access has been granted.',
              },
              checkout_options: {
                embed: false,
                media: true,
                logo: true,
                desc: true,
                discount: true,
                dark: false,
              },
              expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes expiry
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
        }),
      }
    );

    if (!checkoutResponse.ok) {
      const errorData = await checkoutResponse.json();
      console.error('Lemon Squeezy API error:', errorData);
      
      // Handle specific error cases
      let errorMessage = 'Failed to create checkout';
      if (checkoutResponse.status === 404) {
        errorMessage = 'Product or variant not found. Please check your Lemon Squeezy configuration.';
      } else if (checkoutResponse.status === 422) {
        errorMessage = 'Invalid checkout data. Please check your product configuration.';
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorMessage,
          details: errorData 
        },
        { status: checkoutResponse.status }
      );
    }

    const data = await checkoutResponse.json();
    
    // Log checkout creation
    console.log(`✅ Checkout created: ${data.data.id} for ${customerEmail}`);
    
    return NextResponse.json({
      success: true,
      url: data.data.attributes.url,
      checkout_id: data.data.id,
      expires_at: data.data.attributes.expires_at,
    });

  } catch (error: any) {
    console.error('Error creating Lemon Squeezy checkout:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

// GET endpoint to verify checkout status
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');

    if (!checkoutId) {
      return NextResponse.json(
        { success: false, error: 'Checkout ID required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'Payment service not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.lemonsqueezy.com/v1/checkouts/${checkoutId}`,
      {
        headers: {
          'Accept': 'application/vnd.api+json',
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch checkout status');
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      status: data.data.attributes.status,
      url: data.data.attributes.url,
    });

  } catch (error: any) {
    console.error('Error fetching checkout status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}