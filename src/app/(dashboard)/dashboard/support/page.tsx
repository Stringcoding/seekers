// src/app/(dashboard)/dashboard/support/page.tsx
//
// Server component: user's support ticket list.
//
// Route: /dashboard/support
// Auth: dashboard layout (client-side `useRequireAuth`) handles redirect.
//       This page additionally calls getMyTickets which requires
//       authentication — returns empty + "Not authenticated" if somehow
//       rendered without a session (defense in depth).
//
// Data: getMyTickets() server action (File #7). RLS ensures only
//       the current user's tickets are returned.
//
// Chrome: rendered inside (dashboard)/layout.tsx — sidebar, header,
//         content container all applied automatically.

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
    googleBot: { index: false, follow: false },
  },
};

// ------------------------------------------------------------
// Cache policy
// ------------------------------------------------------------
//
// Support ticket lists are user-specific and change frequently
// (new replies, status changes). No caching at the page level.
// Client-side navigation via revalidatePath in the actions
// ensures freshness.

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

export default async function SupportPage() {
  const result = await getMyTickets();

  // Auth failure → the dashboard layout should have caught this,
  // but if it didn't, show a graceful message rather than a crash.
  if (result.error === 'Not authenticated') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center py-12">
          <h1 className="text-lg font-bold text-foreground">
            Please sign in to view your tickets
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Support tickets are tied to your account.
          </p>
          <Button asChild className="mt-4 gap-2 text-xs h-9">
            <Link href="/sign-in?redirect=/dashboard/support">Sign In</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Database error → show error state
  if (result.error) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center py-12 rounded-xl border border-destructive/20 bg-destructive/5">
          <h1 className="text-lg font-bold text-foreground">
            Could not load your tickets
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {result.error}
          </p>
          <Button
            asChild
            variant="outline"
            className="mt-4 text-xs h-9"
          >
            <Link href="/dashboard/support">Try Again</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Headphones className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">
              Support Tickets
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 ml-11">
            {result.total === 0
              ? 'Get help from our team — create your first ticket below.'
              : `You have ${result.total} ${result.total === 1 ? 'ticket' : 'tickets'}. We respond within 24 hours.`}
          </p>
        </div>

        <Button asChild className="gap-2 text-xs font-semibold h-9 shrink-0">
          <Link href="/dashboard/support/new">
            <Plus className="h-3.5 w-3.5" />
            New Ticket
          </Link>
        </Button>
      </div>

      {/* Info banner (only if tickets exist) */}
      {result.total > 0 && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 text-[11px] text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
          <span>
            Click any ticket to view the full conversation. Replies are delivered
            instantly to this page — we&apos;ll also email you when a new message
            arrives.
          </span>
        </div>
      )}

      {/* Ticket list (client component) */}
      <TicketList tickets={result.tickets} total={result.total} />
    </div>
  );
}
