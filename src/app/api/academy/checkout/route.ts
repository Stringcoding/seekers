import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createCheckoutSession } from '@/lib/payment/lemon-squeezy/client';
import { getAcademyProductFromLemonSqueezy } from '@/lib/payment/lemon-squeezy/products';

export async function POST(request: NextRequest) {
  try {
    // =============================================
    // AUTHENTICATION
    // =============================================

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
        },
        { status: 401 }
      );
    }

    // =============================================
    // READ REQUEST
    // =============================================

    const body = await request.json();

    const {
      resourceType,
      resourceId,
      variantId,
    } = body;

    if (
      !resourceType ||
      !resourceId ||
      !variantId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      );
    }

    // =============================================
    // VALIDATE RESOURCE TYPE
    // =============================================

    if (resourceType !== 'course') {
      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported academy resource type',
        },
        { status: 400 }
      );
    }

    // =============================================
    // GET LEMON SQUEEZY PRODUCT MAPPING
    // =============================================

    const mapping =
      await getAcademyProductFromLemonSqueezy(
        resourceId,
        variantId
      );

    if (!mapping) {
      return NextResponse.json(
        {
          success: false,
          error: 'Product not found',
        },
        { status: 404 }
      );
    }

    // =============================================
    // GET USER PROFILE
    // =============================================

    const { data: profile, error: profileError } =
      await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();

    if (profileError) {
      console.warn(
        'Could not load user profile:',
        profileError
      );
    }

    const userName =
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.email?.split('@')[0] ||
      'User';

    // =============================================
    // CREATE CHECKOUT
    // =============================================

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      console.error(
        'NEXT_PUBLIC_APP_URL is not configured'
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Application URL is not configured',
        },
        { status: 500 }
      );
    }

    const checkout =
      await createCheckoutSession({
        productId:
          mapping.lemonSqueezyProductId,

        variantId:
          mapping.lemonSqueezyVariantId,

        userId: user.id,

        userEmail:
          user.email || '',

        userName,

        successUrl:
          `${appUrl}/academy/payment/success?session_id={checkout_id}`,

        cancelUrl:
          `${appUrl}/academy/payment/cancelled`,
      });

    // =============================================
    // VALIDATE CHECKOUT RESPONSE
    // =============================================

    if (!checkout?.url) {
      console.error(
        'Invalid checkout response:',
        checkout
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create checkout',
        },
        { status: 500 }
      );
    }

    // =============================================
    // RETURN CHECKOUT
    // =============================================

    return NextResponse.json({
      success: true,
      checkoutUrl: checkout.url,
      checkoutId: checkout.checkoutId,
    });

  } catch (error: unknown) {
    console.error(
      'Academy checkout error:',
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : 'Failed to create checkout';

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}