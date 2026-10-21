// src/app/api/email/send/route.ts
//
// Email delivery endpoint.
//
// Production provider: Resend.
// Requires env: RESEND_API_KEY
// Optional env: EMAIL_FROM (falls back to noreply@aiseeker.com)
//
// Returns { success, delivered, id?, error? }
//   - `delivered: true` means Resend confirmed the send
//   - `delivered: false` means either provider error or dev-mode log
//   - Callers (sendEmailDetailed, outbox dispatcher) must honor `delivered`,
//     not just HTTP 200
//
// In development (NODE_ENV=development), the email is logged but not sent,
// unless RESEND_API_KEY is set and FORCE_EMAIL_SEND=true.
//
// Alternative providers (Nodemailer, Brevo) remain below as reference.

import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

// =============================================
// PROVIDER CONFIG
// =============================================

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function getFromAddress(overrideFrom?: string): string {
  if (overrideFrom) return overrideFrom;
  if (process.env.EMAIL_FROM) return process.env.EMAIL_FROM;
  return 'AI Seeker <noreply@aiseeker.online>';
}

// =============================================
// HANDLER
// =============================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, html, from } = body;

    if (!to || !subject || !html) {
      return NextResponse.json(
        { success: false, delivered: false, error: 'Missing required fields' },
        { status: 400 },
      );
    }

    // ------------------------------------------------------------
    // Development mode: log only (unless explicitly forced to send)
    // ------------------------------------------------------------
    const isDev = process.env.NODE_ENV === 'development';
    const forceSend = process.env.FORCE_EMAIL_SEND === 'true';
    const resend = getResendClient();

    if (isDev && !(forceSend && resend)) {
      console.log('📧 Email would be sent (development mode):');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`From: ${getFromAddress(from)}`);
      console.log(`HTML: ${html.substring(0, 200)}...`);

      return NextResponse.json({
        success: true,
        delivered: false,
        message: 'Email logged (development mode)',
      });
    }

    // ------------------------------------------------------------
    // No provider configured: log and return delivered: false
    // ------------------------------------------------------------
    if (!resend) {
      console.warn(
        '📧 RESEND_API_KEY not set — email logged but not delivered:',
      );
      console.warn(`To: ${to}`);
      console.warn(`Subject: ${subject}`);

      return NextResponse.json({
        success: true,
        delivered: false,
        message: 'Email logged (no provider configured)',
      });
    }

    // ------------------------------------------------------------
    // Real send via Resend
    // ------------------------------------------------------------
    const { data, error } = await resend.emails.send({
      from: getFromAddress(from),
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error('[email/send] Resend error:', error);
      return NextResponse.json(
        {
          success: false,
          delivered: false,
          error: error.message || 'Resend delivery failed',
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      delivered: true,
      id: data?.id,
      message: 'Email sent successfully',
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to send email';
    console.error('[email/send] unexpected error:', message);

    return NextResponse.json(
      { success: false, delivered: false, error: message },
      { status: 500 },
    );
  }
}
