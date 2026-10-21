// =============================================
// SUPPORT TICKET EMAILS (additive — appended to file)
// =============================================
//
// These build on the existing sendEmail() wrapper but track
// delivery honestly. The existing sendEmail() returns a lossy
// boolean ("request to /api/email/send succeeded"), which is
// not enough for the support outbox retry logic. We add
// sendEmailDetailed() which surfaces real delivery info.
//
// Templates match the visual style of the existing payment
// templates: same card layout, same colors, same footer.
//
// Per spec: emails are ALERTS, not copies of the conversation.
// The full thread stays behind authentication.
// =============================================

interface SendEmailDetailedResult {
  /** True only if the email provider confirmed delivery */
  delivered: boolean;
  /** Provider message id (Resend returns one) */
  id?: string;
  /** Error message if delivery failed */
  error?: string;
}

/**
 * Send an email and return honest delivery status.
 *
 * This differs from sendEmail() above:
 *   - sendEmail() returns true if the HTTP request to our
 *     internal /api/email/send route succeeded — even if the
 *     provider silently failed.
 *   - sendEmailDetailed() checks the response body's `delivered`
 *     field, so callers (like the outbox dispatcher) can retry
 *     on real failures.
 */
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

    // Our /api/email/send route returns { success, delivered, id?, error? }
    // We parse and honor `delivered`, not just HTTP 200.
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
// SUPPORT: TICKET CREATED — USER ACKNOWLEDGEMENT
// =============================================

interface SupportTicketCreatedUserData {
  user_name: string;
  user_email: string;
  ticket_number: string;
  ticket_subject: string;
  /** Link to the ticket thread in the dashboard */
  ticket_url: string;
}

/**
 * Simple acknowledgement — NOT a copy of the conversation.
 * Just confirms receipt and links to the dashboard.
 */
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
// SUPPORT: TICKET CREATED — ADMIN NOTIFICATION
// =============================================

interface SupportTicketCreatedAdminData {
  admin_email: string;
  ticket_number: string;
  ticket_subject: string;
  ticket_id: string;
  inquiry_type: string;
  priority: 'normal' | 'urgent';
  user_name: string;
  user_email: string;
  /** Link to the admin thread view */
  admin_ticket_url: string;
}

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
        .footer a { color: #6366f1; text-decoration: none; }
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
// SUPPORT: REPLY NOTIFICATION (works both directions)
// =============================================

interface SupportReplyNotificationData {
  recipient_name: string;
  recipient_email: string;
  /** "user" = notifying user that admin replied; "admin" = notifying admin that user replied */
  recipient_role: 'user' | 'admin';
  ticket_number: string;
  ticket_subject: string;
  /** Link appropriate to the recipient (dashboard vs control-center) */
  ticket_url: string;
  /** Sender display name (e.g. "AI Seeker Support" or user's name) */
  sender_label: string;
  /** One-line preview — not the full message */
  preview: string;
  /** True if the message has an attachment (we never email the file) */
  has_attachment: boolean;
}

/**
 * Single function for both directions. Whether the recipient is
 * the user or the admin, the email says "a reply is available"
 * and links to the thread. Never copies the full message.
 */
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
