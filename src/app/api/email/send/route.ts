// src/app/api/email/send/route.ts

import { NextRequest, NextResponse } from 'next/server';

// =============================================
// EMAIL PROVIDER CONFIGURATION
// =============================================

// Option 1: Using Resend
// import { Resend } from 'resend';
// const resend = new Resend(process.env.RESEND_API_KEY);

// Option 2: Using Nodemailer
// import nodemailer from 'nodemailer';
// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: parseInt(process.env.SMTP_PORT || '587'),
//   secure: process.env.SMTP_SECURE === 'true',
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
// });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, html, from } = body;

    if (!to || !subject || !html) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // For development: log email instead of sending
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Email would be sent:');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`From: ${from || 'noreply@aiseeker.com'}`);
      console.log(`HTML: ${html.substring(0, 200)}...`);

      return NextResponse.json({
        success: true,
        message: 'Email logged (development mode)',
        delivered: false,
      });
    }

    // =============================================
    // Option 1: Resend
    // =============================================
    // const { data, error } = await resend.emails.send({
    //   from: from || 'AI Seeker <noreply@aiseeker.com>',
    //   to: [to],
    //   subject,
    //   html,
    // });
    // 
    // if (error) {
    //   console.error('Resend error:', error);
    //   return NextResponse.json(
    //     { error: error.message },
    //     { status: 500 }
    //   );
    // }
    // 
    // return NextResponse.json({
    //   success: true,
    //   message: 'Email sent successfully',
    //   delivered: true,
    //   id: data?.id,
    // });

    // =============================================
    // Option 2: Nodemailer
    // =============================================
    // const info = await transporter.sendMail({
    //   from: from || 'AI Seeker <noreply@aiseeker.com>',
    //   to: to,
    //   subject: subject,
    //   html: html,
    // });
    // 
    // return NextResponse.json({
    //   success: true,
    //   message: 'Email sent successfully',
    //   delivered: true,
    //   id: info.messageId,
    // });

    // =============================================
    // Option 3: Custom SMTP with Brevo (Sendinblue)
    // =============================================
    // const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'api-key': process.env.BREVO_API_KEY!,
    //   },
    //   body: JSON.stringify({
    //     sender: {
    //       name: 'AI Seeker',
    //       email: 'noreply@aiseeker.com',
    //     },
    //     to: [{ email: to }],
    //     subject: subject,
    //     htmlContent: html,
    //   }),
    // });
    // 
    // if (!response.ok) {
    //   const error = await response.text();
    //   console.error('Brevo error:', error);
    //   return NextResponse.json(
    //     { error: error },
    //     { status: 500 }
    //   );
    // }
    // 
    // return NextResponse.json({
    //   success: true,
    //   message: 'Email sent successfully',
    //   delivered: true,
    // });

    // Fallback: log email
    console.log('📧 Email would be sent (no provider configured):');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);

    return NextResponse.json({
      success: true,
      message: 'Email logged (no provider configured)',
      delivered: false,
    });

  } catch (error: any) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}