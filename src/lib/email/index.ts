// src/lib/email/index.ts

import { createClient } from '@supabase/supabase-js';

// =============================================
// INTERFACES
// =============================================

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

interface PaymentConfirmationData {
  user_name: string;
  user_email: string;
  resource_title: string;
  resource_type: 'course' | 'assessment' | 'subscription';
  amount: number;
  currency: string;
  transaction_id: string;
  receipt_url?: string;
  access_url: string;
  expiry_date?: string;
}

interface ReceiptData {
  user_name: string;
  user_email: string;
  resource_title: string;
  resource_type: 'course' | 'assessment' | 'subscription';
  amount: number;
  currency: string;
  transaction_id: string;
  purchase_date: string;
  payment_method: string;
}

interface AccessGrantedData {
  user_name: string;
  user_email: string;
  resource_title: string;
  resource_type: 'course' | 'assessment' | 'subscription';
  access_url: string;
  expiry_date?: string;
  features: string[];
}

// =============================================
// SUPPORT TYPES
// =============================================

interface SendEmailDetailedResult {
  delivered: boolean;
  id?: string;
  error?: string;
}

interface SupportTicketCreatedUserData {
  user_name: string;
  user_email: string;
  ticket_number: string;
  ticket_subject: string;
  ticket_url: string;
}

interface SupportTicketCreatedAdminData {
  admin_email: string;
  ticket_number: string;
  ticket_subject: string;
  ticket_id: string;
  inquiry_type: string;
  priority: 'normal' | 'urgent';
  user_name: string;
  user_email: string;
  admin_ticket_url: string;
}

interface SupportReplyNotificationData {
  recipient_name: string;
  recipient_email: string;
  recipient_role: 'user' | 'admin';
  ticket_number: string;
  ticket_subject: string;
  ticket_url: string;
  sender_label: string;
  preview: string;
  has_attachment: boolean;
}

// =============================================
// EMAIL SENDER (original — unchanged)
// =============================================

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/email/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      console.error('Failed to send email:', await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

// =============================================
// PAYMENT CONFIRMATION EMAIL (original — unchanged)
// =============================================

export async function sendPaymentConfirmationEmail(data: PaymentConfirmationData): Promise<boolean> {
  const subject = `✅ Payment Confirmed: ${data.resource_title}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Confirmation</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { text-align: center; margin-bottom: 32px; }
        .logo { font-size: 28px; font-weight: 800; color: #6366f1; text-decoration: none; }
        .badge { display: inline-block; background-color: #22c55e; color: white; font-weight: 600; font-size: 14px; padding: 8px 20px; border-radius: 9999px; margin-top: 16px; }
        h1 { font-size: 24px; font-weight: 700; margin: 16px 0 8px; color: #0f172a; }
        p { color: #64748b; line-height: 1.6; margin: 8px 0; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .details { background-color: #f8fafc; border-radius: 12px; padding: 20px; margin: 16px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .detail-row .label { color: #64748b; }
        .detail-row .value { font-weight: 600; color: #0f172a; }
        .price { font-size: 28px; font-weight: 700; color: #f59e0b; }
        .button { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; padding: 12px 32px; border-radius: 12px; text-decoration: none; margin-top: 16px; }
        .button:hover { background-color: #4f46e5; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
        .footer a { color: #6366f1; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            <div class="badge">✅ Payment Confirmed</div>
          </div>

          <h1>Thank you, ${data.user_name}!</h1>
          <p>Your payment has been confirmed. You now have full access to <strong>${data.resource_title}</strong>.</p>

          <hr class="divider" />

          <div class="details">
            <div class="detail-row">
              <span class="label">Resource</span>
              <span class="value">${data.resource_title}</span>
            </div>
            <div class="detail-row">
              <span class="label">Type</span>
              <span class="value">${data.resource_type.charAt(0).toUpperCase() + data.resource_type.slice(1)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Amount</span>
              <span class="price">${formatCurrency(data.amount, data.currency)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Transaction ID</span>
              <span class="value" style="font-size:12px;font-family:monospace;">${data.transaction_id}</span>
            </div>
            ${data.expiry_date ? `
            <div class="detail-row">
              <span class="label">Access Expires</span>
              <span class="value">${new Date(data.expiry_date).toLocaleDateString()}</span>
            </div>
            ` : ''}
          </div>

          <div style="text-align:center;">
            <a href="${data.access_url}" class="button">Access Your Content →</a>
          </div>

          <hr class="divider" />

          <p style="font-size:14px;color:#64748b;">
            You'll receive a separate receipt for your records. If you have any questions, 
            please <a href="${process.env.NEXT_PUBLIC_APP_URL}/support" style="color:#6366f1;">contact support</a>.
          </p>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AI Seeker. All rights reserved.</p>
            <p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy">Privacy</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms">Terms</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/support">Support</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: data.user_email,
    subject,
    html,
  });
}

// =============================================
// RECEIPT EMAIL (original — unchanged)
// =============================================

export async function sendReceiptEmail(data: ReceiptData): Promise<boolean> {
  const subject = `🧾 Receipt: ${data.resource_title}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Receipt</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .logo { font-size: 24px; font-weight: 800; color: #6366f1; text-decoration: none; }
        .receipt-badge { font-size: 12px; color: #64748b; padding: 4px 12px; border: 1px solid #e2e8f0; border-radius: 9999px; }
        h1 { font-size: 22px; font-weight: 700; margin: 0 0 8px; color: #0f172a; }
        .subtitle { color: #64748b; margin: 0 0 24px; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .receipt-details { background-color: #f8fafc; border-radius: 12px; padding: 24px; }
        .receipt-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .receipt-row .label { color: #64748b; }
        .receipt-row .value { font-weight: 500; color: #0f172a; }
        .total-row { border-top: 2px solid #e2e8f0; padding-top: 16px; margin-top: 8px; }
        .total-row .label { font-weight: 600; color: #0f172a; }
        .total-row .value { font-size: 20px; font-weight: 700; color: #f59e0b; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
        .footer a { color: #6366f1; text-decoration: none; }
        .button-print { display: inline-block; background-color: #f1f5f9; color: #0f172a; font-weight: 500; padding: 8px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; margin-top: 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            <span class="receipt-badge">RECEIPT</span>
          </div>

          <h1>Payment Receipt</h1>
          <p class="subtitle">Thank you for your purchase!</p>

          <hr class="divider" />

          <div class="receipt-details">
            <div class="receipt-row">
              <span class="label">Transaction ID</span>
              <span class="value" style="font-family:monospace;font-size:12px;">${data.transaction_id}</span>
            </div>
            <div class="receipt-row">
              <span class="label">Date</span>
              <span class="value">${new Date(data.purchase_date).toLocaleString()}</span>
            </div>
            <div class="receipt-row">
              <span class="label">Item</span>
              <span class="value">${data.resource_title}</span>
            </div>
            <div class="receipt-row">
              <span class="label">Type</span>
              <span class="value">${data.resource_type.charAt(0).toUpperCase() + data.resource_type.slice(1)}</span>
            </div>
            <div class="receipt-row">
              <span class="label">Payment Method</span>
              <span class="value">${data.payment_method}</span>
            </div>
            <div class="receipt-row total-row">
              <span class="label">Total</span>
              <span class="value">${formatCurrency(data.amount, data.currency)}</span>
            </div>
          </div>

          <div style="text-align:center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/academy/payment/verify?transaction_id=${data.transaction_id}" class="button-print">
              🖨️ Download Receipt
            </a>
          </div>

          <div class="footer">
            <p>This receipt serves as your official payment record.</p>
            <p>© ${new Date().getFullYear()} AI Seeker. All rights reserved.</p>
            <p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy">Privacy</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms">Terms</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/support">Support</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: data.user_email,
    subject,
    html,
  });
}

// =============================================
// ACCESS GRANTED EMAIL (original — unchanged)
// =============================================

export async function sendAccessGrantedEmail(data: AccessGrantedData): Promise<boolean> {
  const subject = `🎉 Access Granted: ${data.resource_title}`;

  const featuresList = data.features.map(f => `
    <li style="margin: 8px 0;display:flex;align-items:center;gap:8px;">
      <span style="color:#22c55e;">✅</span>
      <span>${f}</span>
    </li>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Access Granted</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { text-align: center; margin-bottom: 32px; }
        .logo { font-size: 28px; font-weight: 800; color: #6366f1; text-decoration: none; }
        .badge { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; font-size: 14px; padding: 8px 20px; border-radius: 9999px; margin-top: 16px; }
        h1 { font-size: 24px; font-weight: 700; margin: 16px 0 8px; color: #0f172a; }
        p { color: #64748b; line-height: 1.6; margin: 8px 0; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .features { background-color: #f8fafc; border-radius: 12px; padding: 20px 24px; margin: 16px 0; }
        .features ul { list-style: none; padding: 0; margin: 0; }
        .button { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; padding: 12px 32px; border-radius: 12px; text-decoration: none; margin-top: 16px; }
        .button:hover { background-color: #4f46e5; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
        .footer a { color: #6366f1; text-decoration: none; }
        .expiry { background-color: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 12px 16px; margin: 16px 0; font-size: 14px; color: #92400e; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            <div class="badge">🎉 Access Granted</div>
          </div>

          <h1>You're all set, ${data.user_name}!</h1>
          <p>Your access to <strong>${data.resource_title}</strong> has been activated.</p>

          ${data.expiry_date ? `
          <div class="expiry">
            ⏰ <strong>Access Expires:</strong> ${new Date(data.expiry_date).toLocaleDateString()}
          </div>
          ` : ''}

          <hr class="divider" />

          <h3 style="margin:0 0 8px;">What's included:</h3>
          <div class="features">
            <ul>
              ${featuresList}
            </ul>
          </div>

          <div style="text-align:center;">
            <a href="${data.access_url}" class="button">Start Learning →</a>
          </div>

          <hr class="divider" />

          <p style="font-size:14px;color:#64748b;">
            Need help? Visit our <a href="${process.env.NEXT_PUBLIC_APP_URL}/support" style="color:#6366f1;">support center</a> 
            or reply to this email.
          </p>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AI Seeker. All rights reserved.</p>
            <p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy">Privacy</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms">Terms</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/support">Support</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: data.user_email,
    subject,
    html,
  });
}

// =============================================
// SUPPORT: sendEmailDetailed (new — File #4)
// =============================================

export async function sendEmailDetailed(
  options: EmailOptions,
): Promise<SendEmailDetailedResult> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/email/send`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options),
      },
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      console.error('Email send failed (non-2xx):', errorText);
      return { delivered: false, error: errorText };
    }

    const body = (await response.json().catch(() => ({}))) as {
      delivered?: boolean;
      id?: string;
      error?: string;
    };

    if (body.delivered === true) {
      return { delivered: true, id: body.id };
    }

    return {
      delivered: false,
      error: body.error || 'Provider did not confirm delivery',
    };
  } catch (error) {
    console.error('Error sending email (detailed):', error);
    return {
      delivered: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// =============================================
// SUPPORT: TICKET CREATED — USER ACK (new — File #4)
// =============================================

export async function sendSupportTicketCreatedUserEmail(
  data: SupportTicketCreatedUserData,
): Promise<SendEmailDetailedResult> {
  const subject = `We received your request — ${data.ticket_number}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Support Request Received</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { text-align: center; margin-bottom: 32px; }
        .logo { font-size: 28px; font-weight: 800; color: #6366f1; text-decoration: none; }
        .badge { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; font-size: 14px; padding: 8px 20px; border-radius: 9999px; margin-top: 16px; }
        h1 { font-size: 24px; font-weight: 700; margin: 16px 0 8px; color: #0f172a; }
        p { color: #64748b; line-height: 1.6; margin: 8px 0; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .ticket-box { background-color: #f8fafc; border-radius: 12px; padding: 20px; margin: 16px 0; text-align: center; }
        .ticket-label { color: #64748b; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
        .ticket-number { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 20px; font-weight: 700; color: #6366f1; }
        .subject-line { color: #0f172a; font-size: 14px; font-weight: 500; margin-top: 12px; }
        .button { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; padding: 12px 32px; border-radius: 12px; text-decoration: none; margin-top: 16px; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
        .footer a { color: #6366f1; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            <div class="badge">Request Received</div>
          </div>

          <h1>Thanks, ${data.user_name}!</h1>
          <p>We've received your support request and our team will review it shortly.</p>

          <div class="ticket-box">
            <div class="ticket-label">Your Ticket</div>
            <div class="ticket-number">${data.ticket_number}</div>
            <div class="subject-line">${data.ticket_subject}</div>
          </div>

          <p>You can view updates and reply to our team anytime from your dashboard. We'll notify you by email when there's a new response.</p>

          <div style="text-align:center;">
            <a href="${data.ticket_url}" class="button">View Ticket →</a>
          </div>

          <hr class="divider" />

          <p style="font-size:14px;color:#64748b;">
            For your privacy, we don't include conversation details in email — you'll need to log in to view replies and attachments.
          </p>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AI Seeker. All rights reserved.</p>
            <p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy">Privacy</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms">Terms</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmailDetailed({
    to: data.user_email,
    subject,
    html,
  });
}

// =============================================
// SUPPORT: TICKET CREATED — ADMIN NOTIFY (new — File #4)
// =============================================

export async function sendSupportTicketCreatedAdminEmail(
  data: SupportTicketCreatedAdminData,
): Promise<SendEmailDetailedResult> {
  const priorityBadge = data.priority === 'urgent'
    ? '<span style="background:#ef4444;color:white;font-size:11px;font-weight:700;padding:3px 10px;border-radius:9999px;text-transform:uppercase;letter-spacing:0.5px;">Urgent</span>'
    : '<span style="background:#e2e8f0;color:#475569;font-size:11px;font-weight:600;padding:3px 10px;border-radius:9999px;text-transform:uppercase;letter-spacing:0.5px;">Normal</span>';

  const subject = `[${data.priority.toUpperCase()}] New ticket ${data.ticket_number}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Support Ticket</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .logo { font-size: 24px; font-weight: 800; color: #6366f1; text-decoration: none; }
        h1 { font-size: 22px; font-weight: 700; margin: 0 0 8px; color: #0f172a; }
        .subtitle { color: #64748b; margin: 0 0 24px; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .details { background-color: #f8fafc; border-radius: 12px; padding: 20px; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .detail-row .label { color: #64748b; }
        .detail-row .value { font-weight: 600; color: #0f172a; }
        .button { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; padding: 12px 32px; border-radius: 12px; text-decoration: none; margin-top: 16px; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            ${priorityBadge}
          </div>

          <h1>New support ticket</h1>
          <p class="subtitle">${data.ticket_number}</p>

          <hr class="divider" />

          <div class="details">
            <div class="detail-row">
              <span class="label">Subject</span>
              <span class="value">${data.ticket_subject}</span>
            </div>
            <div class="detail-row">
              <span class="label">Category</span>
              <span class="value">${data.inquiry_type}</span>
            </div>
            <div class="detail-row">
              <span class="label">From</span>
              <span class="value">${data.user_name} (${data.user_email})</span>
            </div>
          </div>

          <div style="text-align:center;">
            <a href="${data.admin_ticket_url}" class="button">Open in Control Center →</a>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AI Seeker. Internal notification.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmailDetailed({
    to: data.admin_email,
    subject,
    html,
  });
}

// =============================================
// SUPPORT: REPLY NOTIFICATION (new — File #4)
// =============================================

export async function sendSupportReplyNotificationEmail(
  data: SupportReplyNotificationData,
): Promise<SendEmailDetailedResult> {
  const subject =
    data.recipient_role === 'user'
      ? `New reply on ${data.ticket_number}`
      : `New message from user on ${data.ticket_number}`;

  const ctaLabel =
    data.recipient_role === 'user'
      ? 'View Reply →'
      : 'Open in Control Center →';

  const attachmentNote = data.has_attachment
    ? '<p style="font-size:13px;color:#64748b;margin-top:12px;">📎 This message includes an attachment. Log in to view it securely.</p>'
    : '';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Reply</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); padding: 40px; border: 1px solid #e2e8f0; }
        .header { text-align: center; margin-bottom: 32px; }
        .logo { font-size: 28px; font-weight: 800; color: #6366f1; text-decoration: none; }
        .badge { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; font-size: 14px; padding: 8px 20px; border-radius: 9999px; margin-top: 16px; }
        h1 { font-size: 24px; font-weight: 700; margin: 16px 0 8px; color: #0f172a; }
        p { color: #64748b; line-height: 1.6; margin: 8px 0; }
        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
        .preview { background-color: #f8fafc; border-left: 3px solid #6366f1; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 14px; color: #0f172a; font-style: italic; }
        .button { display: inline-block; background-color: #6366f1; color: white; font-weight: 600; padding: 12px 32px; border-radius: 12px; text-decoration: none; margin-top: 16px; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
        .footer a { color: #6366f1; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="header">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" class="logo">AI Seeker</a>
            <div class="badge">New Reply</div>
          </div>

          <h1>Hi ${data.recipient_name},</h1>
          <p><strong>${data.sender_label}</strong> replied to <strong>${data.ticket_number}</strong> — "${data.ticket_subject}".</p>

          <div class="preview">"${data.preview}"</div>

          ${attachmentNote}

          <p>Log in to read the full message and continue the conversation.</p>

          <div style="text-align:center;">
            <a href="${data.ticket_url}" class="button">${ctaLabel}</a>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AI Seeker. All rights reserved.</p>
            <p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy">Privacy</a> •
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/terms">Terms</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmailDetailed({
    to: data.recipient_email,
    subject,
    html,
  });
}

// =============================================
// UTILITY FUNCTIONS (original — unchanged)
// =============================================

function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
