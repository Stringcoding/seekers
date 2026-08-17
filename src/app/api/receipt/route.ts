// src/app/api/academy/receipt/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { generateInvoicePDF, buildInvoiceData } from '@/lib/invoice';

export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const purchaseId = searchParams.get('purchaseId');

    if (!purchaseId) {
      return NextResponse.json(
        { error: 'Missing purchaseId' },
        { status: 400 }
      );
    }

    // Get purchase with user and product details
    const { data: purchase, error: purchaseError } = await supabaseAdmin
      .from('academy_purchases')
      .select(`
        *,
        profiles!user_id (
          id,
          full_name,
          email
        ),
        academy_products!product_id (
          id,
          name,
          resource_type
        )
      `)
      .eq('id', purchaseId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (purchaseError || !purchase) {
      return NextResponse.json(
        { error: 'Purchase not found' },
        { status: 404 }
      );
    }

    // Check if purchase status is completed
    if (purchase.status !== 'completed') {
      return NextResponse.json(
        { error: 'Receipt only available for completed purchases' },
        { status: 400 }
      );
    }

    // Build invoice data
    const invoiceData = buildInvoiceData({
      purchase,
      user: purchase.profiles || user,
      items: [{
        name: purchase.academy_products?.name || 'Course Purchase',
        description: `Purchase of ${purchase.academy_products?.resource_type || 'course'}`,
        quantity: 1,
        unitPrice: purchase.amount,
        total: purchase.amount,
        type: purchase.academy_products?.resource_type || 'course',
      }],
      company: {
        name: process.env.NEXT_PUBLIC_COMPANY_NAME || 'AI Seeker',
        address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || '123 AI Street, Tech City, TC 12345',
        phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || '+1 (555) 123-4567',
        email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || 'support@aiseeker.com',
        website: process.env.NEXT_PUBLIC_COMPANY_WEBSITE || 'https://aiseeker.com',
      },
    });

    // Generate PDF
    const pdfBlob = await generateInvoicePDF(invoiceData);

    return new NextResponse(pdfBlob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoiceData.invoiceNumber}.pdf"`,
      },
    });

  } catch (error: any) {
    console.error('Receipt generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate receipt' },
      { status: 500 }
    );
  }
}

// =============================================
// ROUTE CONFIG
// =============================================

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';