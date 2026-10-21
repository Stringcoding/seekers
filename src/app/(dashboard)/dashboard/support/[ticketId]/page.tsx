// src/app/(dashboard)/dashboard/support/[ticketId]/page.tsx
//
// Server component: single ticket conversation view.
//
// Route: /dashboard/support/[ticketId]
// Auth: dashboard layout (client-side useRequireAuth) + get-ticket-thread
//       server action (which authenticates + RLS enforces ownership).
//
// Data: getTicketThread(ticketId) — returns null/error for:
//       - Invalid UUID
//       - Not authenticated
//       - Ticket not found
//       - Ticket belongs to another user (RLS filters)
//
// Not-found strategy: Option A — in-page state (not notFound(), not
// redirect). Keeps the user inside the dashboard chrome with a clear
// back-to-tickets path.
//
// Data rendering: <TicketThread> client component handles Realtime
// subscription, message bubbles, and reply box.

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Inbox } from 'lucide-react';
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
    googleBot: { index: false, follow: false },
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

export default async function TicketDetailPage({ params }: PageProps) {
  const { ticketId } = await params;

  const result = await getTicketThread(ticketId);

  // ----------------------------------------------------------
  // Not found / forbidden / error — Option A: in-page state
  // ----------------------------------------------------------
  if (!result.success) {
    const notAuthenticated = result.error === 'Not authenticated';
    const notFound =
      result.error === 'Ticket not found' ||
      result.error === 'Invalid ticket ID';

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <BackLink />

        <div className="text-center py-16 px-4 rounded-xl border border-dashed bg-muted/10">
          <div className="w-14 h-14 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            {notAuthenticated ? (
              <AlertCircle className="h-6 w-6" />
            ) : notFound ? (
              <Inbox className="h-6 w-6" />
            ) : (
              <AlertCircle className="h-6 w-6" />
            )}
          </div>

          <h1 className="text-lg font-bold text-foreground mt-3">
            {notAuthenticated
              ? 'Please sign in'
              : notFound
                ? 'Ticket not found'
                : 'Could not load ticket'}
          </h1>

          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
            {notAuthenticated
              ? 'You need to be signed in to view support tickets.'
              : notFound
                ? 'This ticket may have been removed, or it does not belong to your account.'
                : result.error}
          </p>

          <div className="flex items-center justify-center gap-2 pt-4">
            {notAuthenticated ? (
              <Button asChild className="gap-2 text-xs h-9">
                <Link
                  href={`/sign-in?redirect=/dashboard/support/${ticketId}`}
                >
                  Sign In
                </Link>
              </Button>
            ) : (
              <Button asChild className="gap-2 text-xs h-9">
                <Link href="/dashboard/support">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to tickets
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------
  // Success — render thread
  // ----------------------------------------------------------
  const { thread } = result;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <BackLink />
      <TicketThread
        ticket={thread.ticket}
        initialMessages={thread.messages}
      />
    </div>
  );
}

// ------------------------------------------------------------
// Shared back link (small component to avoid duplication)
// ------------------------------------------------------------

function BackLink() {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="-ml-2 text-xs gap-1.5 text-muted-foreground hover:text-foreground h-8"
    >
      <Link href="/dashboard/support">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to tickets
      </Link>
    </Button>
  );
}
