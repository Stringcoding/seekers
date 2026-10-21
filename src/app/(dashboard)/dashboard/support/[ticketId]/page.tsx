// src/app/(dashboard)/dashboard/support/[ticketId]/page.tsx
//
// Server component: single ticket conversation view.
//
// Route: /dashboard/support/[ticketId]
// Auth: Existing dashboard layout + server-side authentication
//       and ownership enforcement in getTicketThread.
//
// Data: getTicketThread(ticketId).
// Rendering: TicketThread handles conversation state and realtime.
//
// Responsive design:
// - Mobile-first layout
// - Tablet and desktop spacing
// - Improved error and empty states
// - Prevents page-level horizontal overflow

import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  AlertCircle,
  Inbox,
  MessageSquare,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getTicketThread } from '@/lib/actions/support/get-ticket-thread';
import TicketThread from '@/components/support/ticket-thread';

// ------------------------------------------------------------
// Metadata
// ------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Ticket Conversation',
  description:
    'View the full conversation for your AI Seeker support ticket.',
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
// Page
// ------------------------------------------------------------

interface PageProps {
  params: Promise<{ ticketId: string }>;
}

export default async function TicketDetailPage({
  params,
}: PageProps) {
  const { ticketId } = await params;

  const result = await getTicketThread(ticketId);

  // ----------------------------------------------------------
  // Not found / forbidden / error
  // ----------------------------------------------------------

  if (!result.success) {
    const notAuthenticated = result.error === 'Not authenticated';

    const notFound =
      result.error === 'Ticket not found' ||
      result.error === 'Invalid ticket ID';

    return (
      <main className="mx-auto w-full min-w-0 max-w-5xl space-y-5 overflow-x-clip pb-6 sm:space-y-7 sm:pb-8">
        <BackLink />

        <section
          aria-labelledby="ticket-error-title"
          className="flex min-w-0 flex-col items-center rounded-2xl border border-dashed border-border bg-card px-4 py-10 text-center sm:px-8 sm:py-16"
        >
          {/* Status icon */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted/70 text-muted-foreground sm:h-16 sm:w-16 sm:rounded-3xl">
            {notFound ? (
              <Inbox
                aria-hidden="true"
                className="h-6 w-6 sm:h-7 sm:w-7"
              />
            ) : (
              <AlertCircle
                aria-hidden="true"
                className="h-6 w-6 sm:h-7 sm:w-7"
              />
            )}
          </div>

          {/* Error information */}
          <div className="mt-5 w-full min-w-0 max-w-lg">
            <h1
              id="ticket-error-title"
              className="break-words text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              {notAuthenticated
                ? 'Please sign in'
                : notFound
                  ? 'Ticket not found'
                  : 'Could not load ticket'}
            </h1>

            <p className="mx-auto mt-2 max-w-md break-words text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              {notAuthenticated
                ? 'You need to be signed in to view your support conversations.'
                : notFound
                  ? 'This ticket may have been removed, or it may not belong to your account.'
                  : result.error}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            {notAuthenticated ? (
              <Button
                asChild
                className="min-h-10 w-full gap-2 sm:w-auto"
              >
                <Link
                  href={`/sign-in?redirect=/dashboard/support/${encodeURIComponent(ticketId)}`}
                >
                  <MessageSquare
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                  Sign in to continue
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                className="min-h-10 w-full gap-2 sm:w-auto"
              >
                <Link href="/dashboard/support">
                  <ArrowLeft
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                  Back to tickets
                </Link>
              </Button>
            )}
          </div>
        </section>
      </main>
    );
  }

  // ----------------------------------------------------------
  // Success — render conversation
  // ----------------------------------------------------------

  const { thread } = result;

  return (
    <main className="mx-auto w-full min-w-0 max-w-5xl space-y-4 overflow-x-clip pb-6 sm:space-y-6 sm:pb-8">
      <BackLink />

      <section
        aria-label="Support ticket conversation"
        className="min-w-0 w-full"
      >
        <TicketThread
          ticket={thread.ticket}
          initialMessages={thread.messages}
        />
      </section>
    </main>
  );
}

// ------------------------------------------------------------
// Shared back navigation
// ------------------------------------------------------------

function BackLink() {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="-ml-2 h-9 max-w-full gap-2 px-2 text-xs text-muted-foreground transition-colors hover:text-foreground sm:h-10 sm:text-sm"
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
  );
}
