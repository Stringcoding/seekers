import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { subscriptionId } = body;

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Missing subscriptionId' },
        { status: 400 }
      );
    }

    // Verify subscription belongs to user
    const { data: subscription, error: subError } = await supabaseAdmin
      .from('academy_subscriptions')
      .select('*')
      .eq('id', subscriptionId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Check if subscription is already cancelled
    if (subscription.status === 'cancelled') {
      return NextResponse.json({
        success: true,
        message: 'Subscription already cancelled',
      });
    }

    // Update subscription status
    const { error: updateError } = await supabaseAdmin
      .from('academy_subscriptions')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', subscriptionId);

    if (updateError) {
      throw updateError;
    }

    // Log the cancellation
    await supabaseAdmin
      .from('admin_audit_logs')
      .insert({
        admin_id: user.id,
        action: 'subscription_cancelled',
        details: {
          subscription_id: subscriptionId,
          user_id: user.id,
          plan_id: subscription.subscription_plan_id,
          cancelled_at: new Date().toISOString(),
        },
        ip_address: request.headers.get('x-forwarded-for') || 'N/A',
        created_at: new Date().toISOString(),
      })
      .select();

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled successfully',
    });

  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to cancel subscription' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';