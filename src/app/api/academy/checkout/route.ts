// src/app/api/academy/checkout/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createCheckoutSession } from '@/lib/payment/lemon-squeezy/client';
import { getAcademyProductFromLemonSqueezy } from '@/lib/payment/lemon-squeezy/products';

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
    const { resourceType, resourceId, variantId } = body;

    if (!resourceType || !resourceId || !variantId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the product mapping
    const mapping = await getAcademyProductFromLemonSqueezy(resourceId, variantId);
    if (!mapping) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    // Create checkout session
    const checkout = await createCheckoutSession({
      productId: mapping.lemonSqueezyProductId,
      variantId: mapping.lemonSqueezyVariantId,
      userId: user.id,
      userEmail: user.email || '',
      userName: profile?.full_name || user.email?.split('@')[0] || 'User',
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/academy/payment/success?session_id={checkout_id}`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/academy/payment/cancelled`,
    });

    return NextResponse.json({
      success: true,
      checkoutUrl: checkout.url,
      checkoutId: checkout.checkoutId,
    });

  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout' },
      { status: 500 }
    );
  }
}