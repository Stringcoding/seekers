
// src/app/(admin)/admin/support/[ticketId]/page.tsx
//
// Server component: admin single-ticket view.
//
// Route (public): /control-center/support/[ticketId]
// Route (internal): /admin/support/[ticketId] (via next.config.ts — Step C)
//
// Auth:
//   1. (admin)/layout.tsx — inline role check, redirects non-admins (Step B)
//   2. getTicketThreadAdmin — re-checks role server-side (File #13)
//   3. Current admin's ID passed to <TicketDetail> for "isOwn" bubble logic
//
// Data loaded server-side:
//   - getTicketThreadAdmin(ticketId) — ticket + all messages + owner/assignee
//   - Current admin's user ID (for isOwn comparison in message bubbles)
//   - Admin list (for assignee picker in <StatusControls>)
//
// Not-found strategy (mirrors File #25):
//   - In-page error state with back-to-queue CTA
//   - Never calls notFound() — keeps admin inside admin chrome
//   - Never redirects — preserves context

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Inbox, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { getTicketThreadAdmin } from '@/lib/actions/admin/support/get-ticket-thread-admin';
import TicketDetail from '@/components/admin/support/ticket-detail';

// ------------------------------------------------------------
// Metadata
// ------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Ticket Detail',
  description: 'Review and respond to a support ticket.',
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

export default async function AdminTicketDetailPage({
  params,
}: PageProps) {
  const { ticketId } = await params;

  // Load thread + admin list + current admin ID in parallel
  const [threadResult, adminsResult, currentAdminResult] =
    await Promise.all([
      getTicketThreadAdmin(ticketId),
      loadAdmins(),
      getCurrentAdmin(),
    ]);

  // ----------------------------------------------------------
  // Error states — Option A (in-page, mirrors File #25)
  // ----------------------------------------------------------
  if (!threadResult.success) {
    const isForbidden = threadResult.error === 'Forbidden';
    const isNotFound =
      threadResult.error === 'Ticket not found' ||
      threadResult.error === 'Invalid ticket ID';
    const isNotAuthenticated = threadResult.error === 'Not authenticated';

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <BackLink />

        <div className="text-center py-16 px-4 rounded-xl border border-dashed bg-muted/10">
          <div className="w-14 h-14 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            {isForbidden ? (
              <ShieldX className="h-6 w-6" />
            ) : isNotFound ? (
              <Inbox className="h-6 w-6" />
            ) : (
              <AlertCircle className="h-6 w-6" />
            )}
          </div>

          <h1 className="text-lg font-bold text-foreground mt-3">
            {isForbidden
              ? 'Access denied'
              : isNotFound
                ? 'Ticket not found'
                : isNotAuthenticated
                  ? 'Please sign in'
                  : 'Could not load ticket'}
          </h1>

          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
            {isForbidden
              ? 'You do not have administrator permissions to view this ticket.'
              : isNotFound
                ? 'This ticket may have been removed, or the ID is invalid.'
                : isNotAuthenticated
                  ? 'Your session may have expired. Please sign in again.'
                  : threadResult.error}
          </p>

          <div className="flex items-center justify-center gap-2 pt-4">
            {isNotAuthenticated ? (
              <Button asChild className="gap-2 text-xs h-9">
                <Link
                  href={`/sign-in?redirect=/control-center/support/${ticketId}`}
                >
                  Sign In
                </Link>
              </Button>
            ) : (
              <Button asChild className="gap-2 text-xs h-9">
                <Link href="/control-center/support">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to queue
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------
  // Success — render detail
  // ----------------------------------------------------------
  const { thread } = threadResult;
  const adminList = adminsResult;
  const currentAdminId = currentAdminResult;

  // If we somehow have no current admin ID (shouldn't happen — layout
  // guard would have redirected), show error
  if (!currentAdminId) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <h1 className="text-lg font-bold text-foreground">
          Could not verify your session
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Please refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BackLink />

      <TicketDetail
        ticket={thread.ticket}
        initialMessages={thread.messages}
        assigneeName={thread.assignee_name}
        ownerName={thread.owner_name}
        ownerEmail={thread.owner_email}
        adminList={adminList}
        currentAdminId={currentAdminId}
      />
    </div>
  );
}

// ------------------------------------------------------------
// Shared back link
// ------------------------------------------------------------

function BackLink() {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="-ml-2 text-xs gap-1.5 text-muted-foreground hover:text-foreground h-8"
    >
      <Link href="/control-center/support">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to queue
      </Link>
    </Button>
  );
}

// ------------------------------------------------------------
// Admin list loader
// ------------------------------------------------------------
//
// Same query as File #29's loadAdmins(). Could be extracted to a
// shared helper (src/lib/actions/admin/support/get-admins.ts), but
// with only two callers and ~15 lines each, inlining is simpler
// than a new file. Rule #3: don't create duplicate tables/functions
// "without first checking" — we checked, the duplication is small
// enough that inlining is the smaller change.

async function loadAdmins(): Promise<
  { id: string; full_name: string }[]
> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'admin')
      .order('full_name', { ascending: true });

    if (error) {
      console.warn(
        '[admin/support/[ticketId]] failed to load admins:',
        error.message,
      );
      return [];
    }

    return (data ?? []).map((a) => ({
      id: a.id,
      full_name: a.full_name || 'Admin',
    }));
  } catch (err) {
    console.warn('[admin/support/[ticketId]] admin list exception:', err);
    return [];
  }
}

// ------------------------------------------------------------
// Current admin loader
// ------------------------------------------------------------
//
// The (admin)/layout.tsx guard (Step B) already verified admin
// role and would have redirected if not admin. This function
// retrieves the current user ID so <TicketDetail> can compute
// `isOwn` for message bubble alignment.

async function getCurrentAdmin(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}
