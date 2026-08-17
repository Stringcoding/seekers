import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  createCheckout,
  lemonSqueezySetup,
} from '@lemonsqueezy/lemonsqueezy.js';

export async function POST(request: NextRequest) {
  try {
    // ============================================================
    // AUTHENTICATION
    // ============================================================

    const supabase = await createClient();

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const user = session.user;

    // ============================================================
    // LEMON SQUEEZY CONFIGURATION
    // ============================================================

    const apiKey = process.env.LEMON_SQUEEZY_API_KEY;
    const storeId = process.env.LEMON_SQUEEZY_STORE_ID;

    if (!apiKey) {
      throw new Error('LEMON_SQUEEZY_API_KEY is not configured');
    }

    if (!storeId) {
      throw new Error('LEMON_SQUEEZY_STORE_ID is not configured');
    }

    const parsedStoreId = Number(storeId);

    if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
      throw new Error('LEMON_SQUEEZY_STORE_ID is invalid');
    }

    lemonSqueezySetup({
      apiKey,
      onError: (error) => {
        console.error('Lemon Squeezy API error:', error);
      },
    });

    // ============================================================
    // REQUEST BODY
    // ============================================================

    const body = await request.json();

    const { planId, productId } = body;

    if (!planId || !productId) {
      return NextResponse.json(
        { error: 'Missing planId or productId' },
        { status: 400 },
      );
    }

    // ============================================================
    // GET SUBSCRIPTION PLAN
    // ============================================================

    const { data: plan, error: planError } = await supabaseAdmin
      .from('academy_subscription_plans')
      .select(`
        *,
        academy_product_prices!inner (
          id,
          price,
          currency,
          interval,
          trial_days,
          lemon_squeezy_variant_id
        )
      `)
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError) {
      console.error('Failed to fetch subscription plan:', planError);

      return NextResponse.json(
        { error: 'Failed to fetch subscription plan' },
        { status: 500 },
      );
    }

    if (!plan) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 },
      );
    }

    // ============================================================
    // GET PRICE / VARIANT
    // ============================================================

    const price = Array.isArray(plan.academy_product_prices)
      ? plan.academy_product_prices[0]
      : plan.academy_product_prices;

    if (!price?.lemon_squeezy_variant_id) {
      return NextResponse.json(
        { error: 'Payment configuration missing' },
        { status: 400 },
      );
    }

    const variantId = Number(price.lemon_squeezy_variant_id);

    if (!Number.isInteger(variantId) || variantId <= 0) {
      return NextResponse.json(
        { error: 'Invalid Lemon Squeezy variant ID' },
        { status: 400 },
      );
    }

    // ============================================================
    // CREATE CHECKOUT
    // ============================================================

    const checkout = await createCheckout(
      parsedStoreId,
      variantId,
      {
        checkoutData: {
          email: user.email ?? '',
          name:
            user.user_metadata?.full_name ??
            user.email?.split('@')[0] ??
            'User',

          custom: {
            user_id: user.id,
            plan_id: String(planId),
            product_id: String(productId),
          },
        },

        productOptions: {
          redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/academy/subscription/success`,
          receiptButtonText: 'Continue to Dashboard',
        },

        checkoutOptions: {
          embed: false,
          media: true,
          logo: true,
        },
      },
    );

    // ============================================================
    // HANDLE LEMON SQUEEZY ERROR
    // ============================================================

    if (checkout.error) {
      console.error(
        'Lemon Squeezy checkout error:',
        checkout.error,
      );

      return NextResponse.json(
        {
          error:
            checkout.error.message ||
            'Failed to create Lemon Squeezy checkout',
        },
        { status: 500 },
      );
    }

    // ============================================================
    // VALIDATE RESPONSE
    // ============================================================

    const checkoutData = checkout.data?.data;

    if (!checkoutData) {
      throw new Error(
        'Lemon Squeezy returned an empty checkout response',
      );
    }

    const checkoutUrl = checkoutData.attributes?.url;

    if (!checkoutUrl) {
      throw new Error(
        'Lemon Squeezy did not return a checkout URL',
      );
    }

    // ============================================================
    // SUCCESS
    // ============================================================

    return NextResponse.json({
      success: true,
      checkoutUrl,
      checkoutId: checkoutData.id,
    });
  } catch (error: unknown) {
    console.error(
      'Subscription checkout error:',
      error,
    );

    const message =
      error instanceof Error
        ? error.message
        : 'Failed to create checkout';

    return NextResponse.json(
      { error: message },
      { status: 500 },
    );
  }
}