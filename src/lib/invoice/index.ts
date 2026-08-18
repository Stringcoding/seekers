// src/lib/invoice/index.ts

import { jsPDF } from 'jspdf';
import { format } from 'date-fns';

// =============================================
// TYPES
// =============================================

export interface InvoiceData {
  invoiceNumber: string;
  orderNumber: string;
  transactionId: string;
  customerName: string;
  customerEmail: string;
  customerAddress?: string;
  customerPhone?: string;
  date: Date;
  dueDate?: Date;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  taxRate: number;
  discount: number;
  discountType?: 'percentage' | 'fixed';
  discountRate?: number;  // ✅ Added
  total: number;
  currency: string;
  paymentMethod: string;
  status: 'paid' | 'pending' | 'refunded' | 'failed';
  notes?: string;
  footer?: string;
  companyName: string;
  companyLogo?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyWebsite?: string;
}

export interface InvoiceItem {
  id?: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type?: 'course' | 'assessment' | 'subscription' | 'bundle';
  taxRate?: number;
}

// =============================================
// HTML TO PDF (Using jspdf)
// =============================================

export async function generateInvoicePDF(data: InvoiceData): Promise<Blob> {
  // Use jspdf to create a professional invoice
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let y = margin;

  // Colors
  const primaryColor = [99, 102, 241]; // #6366f1
  const secondaryColor = [30, 41, 59]; // #1e293b
  const textColor = [71, 85, 105]; // #475569
  const lightBg = [248, 250, 252]; // #f8fafc

  // Helper functions
  const rgb = (r: number, g: number, b: number) => `${r} ${g} ${b}`;
  const setFont = (size: number, weight: 'normal' | 'bold' = 'normal') => {
    doc.setFontSize(size);
    doc.setFont('helvetica', weight);
  };
  const text = (text: string, x: number, y: number, align: 'left' | 'center' | 'right' = 'left') => {
    doc.text(text, x, y, { align });
  };

  // =============================================
  // 1. HEADER
  // =============================================

  // Company Name / Logo
  setFont(24, 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  text(data.companyName, margin, y);

  // Company Info (right aligned)
  setFont(8, 'normal');
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  if (data.companyAddress) {
    text(data.companyAddress, pageWidth - margin, y, 'right');
    y += 4;
  }
  if (data.companyPhone) {
    text(`Phone: ${data.companyPhone}`, pageWidth - margin, y, 'right');
    y += 4;
  }
  if (data.companyEmail) {
    text(`Email: ${data.companyEmail}`, pageWidth - margin, y, 'right');
    y += 4;
  }
  if (data.companyWebsite) {
    text(data.companyWebsite, pageWidth - margin, y, 'right');
    y += 4;
  }

  y += 10;

  // Divider Line
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // =============================================
  // 2. INVOICE TITLE & NUMBER
  // =============================================

  setFont(28, 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  text('INVOICE', margin, y);
  y += 10;

  setFont(10, 'normal');
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  text(`Invoice #: ${data.invoiceNumber}`, margin, y);
  text(`Order #: ${data.orderNumber}`, margin + 80, y);
  text(`Transaction: ${data.transactionId}`, margin + 140, y);
  y += 6;

  text(`Date: ${format(data.date, 'MMMM d, yyyy')}`, margin, y);
  if (data.dueDate) {
    text(`Due Date: ${format(data.dueDate, 'MMMM d, yyyy')}`, margin + 80, y);
  }
  y += 10;

  // Status Badge
  const statusColors = {
    paid: [16, 185, 129], // emerald
    pending: [245, 158, 11], // amber
    refunded: [239, 68, 68], // rose
    failed: [239, 68, 68], // rose
  };
  const statusColor = statusColors[data.status] || statusColors.paid;

  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.setDrawColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.roundedRect(pageWidth - 60, y - 10, 50, 20, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  setFont(10, 'bold');
  text(data.status.toUpperCase(), pageWidth - 35, y + 2, 'center');
  y += 6;

  // =============================================
  // 3. BILL TO
  // =============================================

  y += 14;
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  setFont(12, 'bold');
  text('Bill To:', margin, y);
  y += 6;

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  setFont(10, 'normal');
  text(data.customerName, margin, y);
  y += 5;
  text(data.customerEmail, margin, y);
  y += 5;
  if (data.customerAddress) {
    text(data.customerAddress, margin, y);
    y += 5;
  }
  if (data.customerPhone) {
    text(`Phone: ${data.customerPhone}`, margin, y);
    y += 5;
  }

  y += 10;

  // =============================================
  // 4. ITEMS TABLE
  // =============================================

  // Table Header
  const col1 = margin;
  const col2 = margin + 30;
  const col3 = margin + 100;
  const col4 = margin + 140;
  const col5 = margin + 170;

  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(col1, y, pageWidth - (margin * 2), 8, 'F');
  doc.setTextColor(255, 255, 255);
  setFont(8, 'bold');
  text('#', col1 + 2, y + 5);
  text('Item', col2 + 2, y + 5);
  text('Qty', col3 + 2, y + 5);
  text('Unit Price', col4 + 2, y + 5);
  text('Total', col5 + 2, y + 5);
  y += 10;

  // Table Rows
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  setFont(9, 'normal');

  let rowY = y;
  data.items.forEach((item, index) => {
    // Check if we need a new page
    if (rowY > pageHeight - 50) {
      doc.addPage();
      rowY = margin + 20;
    }

    // Row background (alternating)
    if (index % 2 === 0) {
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(col1, rowY - 2, pageWidth - (margin * 2), 8, 'F');
    }

    text(`${index + 1}`, col1 + 2, rowY + 4);
    text(item.name, col2 + 2, rowY + 4);
    text(`${item.quantity}`, col3 + 2, rowY + 4);
    text(`${data.currency} ${item.unitPrice.toFixed(2)}`, col4 + 2, rowY + 4);
    text(`${data.currency} ${item.total.toFixed(2)}`, col5 + 2, rowY + 4);

    rowY += 8;
  });

  y = rowY + 8;

  // =============================================
  // 5. TOTALS
  // =============================================

  const totalX = pageWidth - margin - 60;

  doc.setDrawColor(200, 200, 200);
  doc.line(totalX - 10, y, pageWidth - margin, y);
  y += 6;

  setFont(9, 'normal');
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  
  // Subtotal
  text('Subtotal', totalX, y);
  text(`${data.currency} ${data.subtotal.toFixed(2)}`, pageWidth - margin, y, 'right');
  y += 6;

  // Tax
  if (data.tax > 0) {
    text(`Tax (${data.taxRate}%)`, totalX, y);
    text(`${data.currency} ${data.tax.toFixed(2)}`, pageWidth - margin, y, 'right');
    y += 6;
  }

  // Discount
  if (data.discount > 0) {
    const discountLabel = data.discountType === 'percentage' && data.discountRate
      ? `Discount (${data.discountRate}%)`
      : 'Discount';
    text(discountLabel, totalX, y);
    text(`-${data.currency} ${data.discount.toFixed(2)}`, pageWidth - margin, y, 'right');
    y += 6;
  }

  // Total
  y += 4;
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.8);
  doc.line(totalX - 10, y - 2, pageWidth - margin, y - 2);
  setFont(14, 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  text('Total', totalX, y + 4);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  text(`${data.currency} ${data.total.toFixed(2)}`, pageWidth - margin, y + 4, 'right');
  y += 14;

  // =============================================
  // 6. PAYMENT METHOD
  // =============================================

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  setFont(9, 'normal');
  text(`Payment Method: ${data.paymentMethod}`, margin, y);
  y += 6;
  text(`Transaction ID: ${data.transactionId}`, margin, y);
  y += 6;

  // =============================================
  // 7. NOTES / FOOTER
  // =============================================

  if (data.notes) {
    y += 6;
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    setFont(10, 'bold');
    text('Notes:', margin, y);
    y += 5;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    setFont(9, 'normal');
    text(data.notes, margin, y);
    y += 6;
  }

  if (data.footer) {
    y = pageHeight - 20;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    setFont(8, 'normal');
    text(data.footer, pageWidth / 2, y, 'center');
  }

  // =============================================
  // GENERATE PDF
  // =============================================

  return doc.output('blob');
}

// =============================================
// HTML INVOICE (for email)
// =============================================

export function generateInvoiceHTML(data: InvoiceData): string {
  const itemsHTML = data.items.map((item, index) => `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${index + 1}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${item.name}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: right;">${data.currency} ${item.unitPrice.toFixed(2)}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600;">${data.currency} ${item.total.toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice ${data.invoiceNumber}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f8fafc;
          margin: 0;
          padding: 40px 20px;
          color: #1e293b;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
          padding: 40px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
          padding-bottom: 20px;
          border-bottom: 2px solid #6366f1;
        }
        .company {
          font-size: 24px;
          font-weight: 800;
          color: #6366f1;
        }
        .invoice-title {
          font-size: 32px;
          font-weight: 700;
          color: #0f172a;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 16px;
          border-radius: 9999px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .status-paid { background: #d1fae5; color: #065f46; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-refunded { background: #fecaca; color: #991b1b; }
        .status-failed { background: #fecaca; color: #991b1b; }
        .bill-to {
          margin: 24px 0;
          padding: 16px;
          background: #f8fafc;
          border-radius: 8px;
        }
        .bill-to h4 { margin: 0 0 8px; color: #0f172a; }
        .bill-to p { margin: 2px 0; color: #64748b; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 24px 0; }
        th {
          background: #6366f1;
          color: white;
          padding: 10px 12px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        td { padding: 10px 12px; font-size: 14px; }
        .totals {
          text-align: right;
          padding: 16px;
          border-top: 2px solid #e2e8f0;
        }
        .totals-row {
          display: flex;
          justify-content: flex-end;
          gap: 32px;
          padding: 4px 0;
          font-size: 14px;
        }
        .totals-row.total {
          font-size: 18px;
          font-weight: 700;
          color: #6366f1;
          border-top: 2px solid #6366f1;
          padding-top: 8px;
          margin-top: 8px;
        }
        .footer {
          margin-top: 32px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          text-align: center;
          font-size: 12px;
          color: #94a3b8;
        }
        .payment-details {
          margin-top: 16px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 8px;
          font-size: 14px;
        }
        @media print {
          body { background: white; padding: 0; }
          .container { box-shadow: none; border-radius: 0; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <div>
            <div class="company">${data.companyName}</div>
            ${data.companyAddress ? `<div style="font-size:12px;color:#64748b;margin-top:4px;">${data.companyAddress}</div>` : ''}
            ${data.companyPhone ? `<div style="font-size:12px;color:#64748b;">${data.companyPhone}</div>` : ''}
            ${data.companyEmail ? `<div style="font-size:12px;color:#64748b;">${data.companyEmail}</div>` : ''}
          </div>
          <div style="text-align:right;">
            <div class="invoice-title">INVOICE</div>
            <div style="font-size:14px;color:#64748b;">#${data.invoiceNumber}</div>
            <div style="font-size:12px;color:#64748b;">${format(data.date, 'MMMM d, yyyy')}</div>
            <div style="margin-top:8px;">
              <span class="status-badge status-${data.status}">${data.status}</span>
            </div>
          </div>
        </div>

        <!-- Bill To -->
        <div class="bill-to">
          <h4>Bill To:</h4>
          <p><strong>${data.customerName}</strong></p>
          <p>${data.customerEmail}</p>
          ${data.customerAddress ? `<p>${data.customerAddress}</p>` : ''}
          ${data.customerPhone ? `<p>${data.customerPhone}</p>` : ''}
        </div>

        <!-- Items Table -->
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Item</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Unit Price</th>
              <th style="text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Totals -->
        <div class="totals">
          <div class="totals-row">
            <span>Subtotal</span>
            <span>${data.currency} ${data.subtotal.toFixed(2)}</span>
          </div>
          ${data.tax > 0 ? `
          <div class="totals-row">
            <span>Tax (${data.taxRate}%)</span>
            <span>${data.currency} ${data.tax.toFixed(2)}</span>
          </div>
          ` : ''}
          ${data.discount > 0 ? `
          <div class="totals-row">
            <span>${data.discountType === 'percentage' && data.discountRate ? `Discount (${data.discountRate}%)` : 'Discount'}</span>
            <span>-${data.currency} ${data.discount.toFixed(2)}</span>
          </div>
          ` : ''}
          <div class="totals-row total">
            <span>Total</span>
            <span>${data.currency} ${data.total.toFixed(2)}</span>
          </div>
        </div>

        <!-- Payment Details -->
        <div class="payment-details">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <div style="font-weight:600;font-size:12px;color:#64748b;">Payment Method</div>
              <div>${data.paymentMethod}</div>
            </div>
            <div>
              <div style="font-weight:600;font-size:12px;color:#64748b;">Transaction ID</div>
              <div style="font-family:monospace;font-size:12px;">${data.transactionId}</div>
            </div>
            <div>
              <div style="font-weight:600;font-size:12px;color:#64748b;">Order Number</div>
              <div>${data.orderNumber}</div>
            </div>
          </div>
        </div>

        <!-- Notes -->
        ${data.notes ? `
        <div style="margin-top:16px;padding:12px;background:#fef3c7;border-radius:8px;font-size:14px;color:#92400e;">
          <strong>Notes:</strong> ${data.notes}
        </div>
        ` : ''}

        <!-- Footer -->
        <div class="footer">
          ${data.footer || 'Thank you for your business!'}
          <br>
          © ${new Date().getFullYear()} ${data.companyName}. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
}

// =============================================
// RECEIPT DATA BUILDER
// =============================================

export function buildInvoiceData(params: {
  purchase: any;
  user: any;
  items: any[];
  company: any;
}): InvoiceData {
  const { purchase, user, items, company } = params;

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxRate = 0; // No tax for now, adjust as needed
  const tax = subtotal * taxRate;
  const discount = 0;
  const discountRate = 0; // ✅ Added
  const total = subtotal + tax - discount;

  return {
    invoiceNumber: `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
    orderNumber: purchase.transaction_reference || `ORD-${purchase.id.slice(0, 8)}`,
    transactionId: purchase.transaction_reference || purchase.id,
    customerName: user.full_name || 'Customer',
    customerEmail: user.email || 'customer@example.com',
    date: new Date(purchase.created_at || Date.now()),
    items: items.map(item => ({
      name: item.name,
      description: item.description,
      quantity: item.quantity || 1,
      unitPrice: item.unitPrice || item.price || 0,
      total: item.total || item.price || 0,
      type: item.type || 'course',
    })),
    subtotal,
    tax,
    taxRate: taxRate * 100,
    discount,
    discountType: 'percentage', // ✅ Added
    discountRate, // ✅ Added
    total,
    currency: purchase.currency || 'USD',
    paymentMethod: 'Credit Card / Lemon Squeezy',
    status: purchase.status === 'completed' ? 'paid' : 'pending',
    companyName: company.name || 'AI Seeker',
    companyAddress: company.address || '123 AI Street, Tech City, TC 12345',
    companyPhone: company.phone || '+1 (555) 123-4567',
    companyEmail: company.email || 'support@aiseeker.com',
    companyWebsite: company.website || 'https://aiseeker.com',
    footer: 'Thank you for choosing AI Seeker Academy!',
  };
}