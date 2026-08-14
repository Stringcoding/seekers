import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getLemonSqueezyClient } from '@/lib/payment/lemon-squeezy/client';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: session } = await supabase.auth.getSession();
    const user = session?.user;

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { planId, productId } = body;

    if (!planId || !productId) {
      return NextResponse.json(
        { error: 'Missing planId or productId' },
        { status: 400 }
      );
    }

    // Get plan details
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

    if (planError || !plan) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      );
    }

    const price = plan.academy_product_prices?.[0];
    if (!price?.lemon_squeezy_variant_id) {
      return NextResponse.json(
        { error: 'Payment configuration missing' },
        { status: 400 }
      );
    }

    // Create checkout session
    const client = getLemonSqueezyClient();
    const checkout = await client.createCheckout({
      data: {
        type: 'checkouts',
        attributes: {
          product_id: productId,
          variant_id: price.lemon_squeezy_variant_id,
          checkout_data: {
            email: user.email || '',
            name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          },
          custom: {
            user_id: user.id,
            plan_id: planId,
          },
        },
        relationships: {
          store: {
            data: {
              type: 'stores',
              id: process.env.LEMON_SQUEEZY_STORE_ID!,
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: checkout.data.attributes.url,
      checkoutId: checkout.data.id,
    });

  } catch (error: any) {
    console.error('Subscription checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout' },
      { status: 500 }
    );
  }
}