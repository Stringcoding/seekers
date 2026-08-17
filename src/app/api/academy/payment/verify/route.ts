import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();

    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get('checkout_id');

    if (!checkoutId) {
      return NextResponse.json(
        { error: 'Missing checkout_id' },
        { status: 400 },
      );
    }

    // ============================================================
    // FIND PURCHASE
    // ============================================================

    const { data: purchase, error: purchaseError } = await supabase
      .from('academy_purchases')
      .select('*')
      .eq('transaction_reference', checkoutId)
      .maybeSingle();

    if (purchaseError) {
      console.error(
        'Failed to find academy purchase:',
        purchaseError,
      );

      return NextResponse.json(
        { error: 'Failed to verify payment' },
        { status: 500 },
      );
    }

    if (!purchase) {
      return NextResponse.json(
        {
          success: false,
          message: 'Payment not found',
        },
        { status: 404 },
      );
    }

    // ============================================================
    // PAYMENT COMPLETED
    // ============================================================

    if (purchase.status === 'completed') {
      return NextResponse.json({
        success: true,
        purchase,
      });
    }

    // ============================================================
    // PAYMENT NOT COMPLETED
    // ============================================================

    return NextResponse.json({
      success: false,
      message: 'Payment not completed',
      status: purchase.status,
    });
  } catch (error: unknown) {
    console.error(
      'Payment verification error:',
      error,
    );

    const message =
      error instanceof Error
        ? error.message
        : 'Failed to verify payment';

    return NextResponse.json(
      { error: message },
      { status: 500 },
    );
  }
}