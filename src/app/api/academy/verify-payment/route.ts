// src/app/api/academy/verify-payment/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');

    if (!checkoutId) {
      return NextResponse.json(
        { error: 'Missing checkout_id' },
        { status: 400 }
      );
    }

    // Get the purchase
    const { data: purchase, error } = await supabaseAdmin
      .from('academy_purchases')
      .select(`
        *,
        academy_products!inner (
          resource_type,
          resource_id
        ),
        academy_entitlements!left (
          id,
          is_active,
          expires_at
        )
      `)
      .eq('transaction_reference', checkoutId)
      .single();

    if (error || !purchase) {
      return NextResponse.json(
        { success: false, message: 'Payment not found' },
        { status: 404 }
      );
    }

    if (purchase.status === 'completed') {
      return NextResponse.json({
        success: true,
        purchase: purchase,
        resource_type: purchase.academy_products?.resource_type,
        resource_id: purchase.academy_products?.resource_id,
        entitlement: purchase.academy_entitlements,
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Payment not completed',
      status: purchase.status,
    });

  } catch (error: any) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to verify payment' },
      { status: 500 }
    );
  }
}