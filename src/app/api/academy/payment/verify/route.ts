import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { getLemonSqueezyClient } from '@/lib/payment/lemon-squeezy/client';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');

    if (!checkoutId) {
      return NextResponse.json(
        { error: 'Missing checkout_id' },
        { status: 400 }
      );
    }

    // Get the checkout status from Lemon Squeezy
    const client = getLemonSqueezyClient();
    const checkout = await client.getCheckout(checkoutId);
    
    // Check if there's a purchase for this checkout
    const { data: purchase } = await supabase
      .from('academy_purchases')
      .select('*')
      .eq('transaction_reference', checkoutId)
      .single();

    if (!purchase) {
      return NextResponse.json(
        { success: false, message: 'Payment not found' },
        { status: 404 }
      );
    }

    if (purchase.status === 'completed') {
      return NextResponse.json({
        success: true,
        purchase: purchase,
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