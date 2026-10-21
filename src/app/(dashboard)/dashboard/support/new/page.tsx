// src/app/(dashboard)/dashboard/support/new/page.tsx
//
// Server component: create a new support ticket.
//
// Route: /dashboard/support/new
// Auth: Existing dashboard layout handles client-side redirects.
//       createTicket performs server-side authentication.
//
// Data: No server-side data fetching.
// Form: Existing TicketForm client component.
//
// Responsive design:
// - Mobile-first layout
// - Tablet and desktop spacing
// - Prevents content overflow
// - Preserves existing functionality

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
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

// ------------------------------------------------------------
// Rendering
// ------------------------------------------------------------

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

export default function NewTicketPage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-4xl space-y-5 overflow-x-clip px-0 pb-6 sm:space-y-7 sm:pb-8">
      {/* Header */}
      <header className="min-w-0">
        {/* Back navigation */}
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 mb-4 h-9 max-w-full gap-2 px-2 text-xs text-muted-foreground transition-colors hover:text-foreground sm:mb-5 sm:h-10 sm:text-sm"
        >
          <Link
            href="/dashboard/support"
            className="inline-flex min-w-0 items-center"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            />
            <span className="truncate">Back to tickets</span>
          </Link>
        </Button>

        {/* Page introduction */}
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          {/* Icon */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary sm:h-14 sm:w-14 sm:rounded-2xl">
            <MessageSquarePlus
              aria-hidden="true"
              className="h-5 w-5 sm:h-6 sm:w-6"
            />
          </div>

          {/* Heading and description */}
          <div className="min-w-0 flex-1 pt-0.5">
            <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl md:text-3xl">
              Create a Support Ticket
            </h1>

            <p className="mt-2 max-w-2xl break-words text-sm leading-6 text-muted-foreground sm:mt-3 sm:text-base sm:leading-7">
              Tell us what you need help with. Include relevant screenshots,
              error messages, and steps to reproduce the issue so our team can
              investigate and assist you faster.
            </p>
          </div>
        </div>
      </header>

      {/* Ticket form */}
      <section
        aria-label="Support ticket form"
        className="min-w-0 w-full"
      >
        <TicketForm />
      </section>

      {/* Support information */}
      <footer className="min-w-0 rounded-xl border border-border/60 bg-muted/20 px-4 py-4 text-center sm:px-6 sm:py-5">
        <p className="break-words text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
          <span className="font-medium text-foreground">
            Typical response time:
          </span>{' '}
          Under 24 hours. Urgent issues are prioritized.
        </p>

        <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
          Prefer email?{' '}
          <Link
            href="/contact"
            className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 transition-colors hover:underline"
          >
            Contact us directly
          </Link>
          .
        </p>
      </footer>
    </main>
  );
}
