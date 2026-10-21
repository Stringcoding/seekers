// src/app/(dashboard)/dashboard/support/page.tsx
//
// Server component: user's support ticket list.
//
// Route: /dashboard/support
// Auth: dashboard layout handles authentication.
// Data: getMyTickets() uses existing server action.
// Security: existing Supabase RLS remains unchanged.
//
// Responsive improvements:
// - Prevents horizontal overflow at the page level.
// - Uses fluid spacing and typography on mobile.
// - Allows the header and action button to adapt to narrow screens.
// - Keeps ticket content within the available width.
// - Preserves all existing authentication and error states.

import type { Metadata } from 'next';
import Link from 'next/link';
import { Headphones, Plus, MessageSquare } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getMyTickets } from '@/lib/actions/support/get-my-tickets';
import TicketList from '@/components/support/ticket-list';

// ------------------------------------------------------------
// Metadata
// ------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Support Tickets',
  description:
    'View and manage your AI Seeker support tickets. Track responses, attach screenshots, and continue conversations with our support team.',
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
// Cache policy
// ------------------------------------------------------------

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Reusable page container
// ------------------------------------------------------------

function PageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 overflow-x-clip px-3 py-4 sm:space-y-6 sm:px-5 sm:py-6 lg:px-6">
      {children}
    </div>
  );
}

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

export default async function SupportPage() {
  const result = await getMyTickets();

  // Authentication error
  if (result.error === 'Not authenticated') {
    return (
      <PageContainer>
        <section className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-card px-4 py-10 text-center sm:px-8 sm:py-12">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Headphones
              className="h-6 w-6"
              aria-hidden="true"
            />
          </div>

          <h1 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
            Please sign in to view your tickets
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Support tickets are tied to your account. Sign in to
            continue your conversations with our support team.
          </p>

          <Button
            asChild
            className="mt-5 min-h-10 w-full gap-2 sm:w-auto"
          >
            <Link href="/sign-in?redirect=/dashboard/support">
              Sign In
            </Link>
          </Button>
        </section>
      </PageContainer>
    );
  }

  // Database error
  if (result.error) {
    return (
      <PageContainer>
        <section
          role="alert"
          className="mx-auto w-full max-w-lg rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-10 text-center sm:px-8 sm:py-12"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <Headphones
              className="h-6 w-6"
              aria-hidden="true"
            />
          </div>

          <h1 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
            Could not load your tickets
          </h1>

          <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
            {result.error}
          </p>

          <Button
            asChild
            variant="outline"
            className="mt-5 min-h-10 w-full sm:w-auto"
          >
            <Link href="/dashboard/support">
              Try Again
            </Link>
          </Button>
        </section>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {/* Page header */}
      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
              <Headphones
                className="h-5 w-5"
                aria-hidden="true"
              />
            </div>

            <h1 className="min-w-0 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Support Tickets
            </h1>
          </div>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:ml-[52px]">
            {result.total === 0
              ? 'Get help from our team — create your first ticket below.'
              : `You have ${result.total} ${
                  result.total === 1 ? 'ticket' : 'tickets'
                }. We respond within 24 hours.`}
          </p>
        </div>

        <Button
          asChild
          className="min-h-11 w-full shrink-0 gap-2 rounded-xl px-4 text-sm font-semibold sm:w-auto"
        >
          <Link href="/dashboard/support/new">
            <Plus
              className="h-4 w-4"
              aria-hidden="true"
            />
            New Ticket
          </Link>
        </Button>
      </header>

      {/* Information banner */}
      {result.total > 0 && (
        <aside className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5 sm:p-4">
          <MessageSquare
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="min-w-0 break-words text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
            Click any ticket to view the full conversation. Replies
            appear on this page, and we&apos;ll also email you when a
            new message arrives.
          </p>
        </aside>
      )}

      {/* Existing ticket list */}
      <section
        aria-label="Your support tickets"
        className="w-full min-w-0"
      >
        <TicketList
          tickets={result.tickets}
          total={result.total}
        />
      </section>
    </PageContainer>
  );
}
