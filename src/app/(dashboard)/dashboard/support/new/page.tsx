// src/app/(dashboard)/dashboard/support/new/page.tsx
//
// Server component: create a new support ticket.
//
// Route: /dashboard/support/new
// Auth: dashboard layout (client-side `useRequireAuth`) handles redirect.
//       The form's createTicket server action requires authentication
//       server-side (File #6), so this page is safe even without a
//       client-side guard.
//
// Data: none loaded server-side. The form component (File #19) handles
//       everything — user identity is retrieved server-side by
//       createTicket, not passed from this page.
//
// Chrome: rendered inside (dashboard)/layout.tsx.

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, MessageSquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TicketForm from '@/components/support/ticket-form';

// ------------------------------------------------------------
// Metadata
// ------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Create Support Ticket',
  description:
    'Create a new support ticket. Describe your issue and our team will respond within 24 hours.',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

// ------------------------------------------------------------
// Cache policy
// ------------------------------------------------------------
//
// No data loaded, but we want fresh state on every navigation.
// A new ticket form must never show stale UI (e.g. success state
// from a previous submission).

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

export default function NewTicketPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 mb-2 text-xs gap-1.5 text-muted-foreground hover:text-foreground h-8"
        >
          <Link href="/dashboard/support">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to tickets
          </Link>
        </Button>

        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-foreground tracking-tight">
              Create a Support Ticket
            </h1>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Describe your issue in as much detail as possible. Include
              screenshots, error messages, and steps to reproduce — the more we
              know, the faster we can help.
            </p>
          </div>
        </div>
      </div>

      {/* Form (client component) */}
      <TicketForm />

      {/* Footer help text */}
      <p className="text-center text-[11px] text-muted-foreground">
        Typical response time: under 24 hours. Urgent issues are prioritized.
        <br />
        Prefer email?{' '}
        <Link
          href="/contact"
          className="text-primary hover:underline font-medium"
        >
          Contact us directly
        </Link>
        .
      </p>
    </div>
  );
}
