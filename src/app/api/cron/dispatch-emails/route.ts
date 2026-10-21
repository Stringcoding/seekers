// src/app/api/cron/dispatch-emails/route.ts
//
// Email dispatcher worker. Runs on a schedule (cron-job.org, every 5 min)
// and processes pending rows from the email_outbox table.
//
// Triggered by:
//   - cron-job.org: GET ?secret=${CRON_SECRET}
//   - Manual call with Authorization: Bearer ${CRON_SECRET}
//   (Same auth pattern as archive-jobs/route.ts and crawl-seo/route.ts.)
//
// Each invocation:
//   1. Verifies auth via isAuthorized()
//   2. Atomically claims up to BATCH_SIZE pending rows (update-then-select)
//   3. For each claimed row:
//        - Sends via sendEmailDetailed()
//        - On success: mark 'sent' + sent_at
//        - On failure: increment attempts, compute next_attempt_at
//          (exponential backoff), or mark 'dead' if max attempts exceeded
//   4. Returns batch summary
//
// Failure isolation:
//   One failed email does NOT abort the batch. Each row is processed
//   independently — a Resend outage for one recipient doesn't block
//   other recipients in the same tick.
//
// Observability:
//   Logs counts and template names on each tick. Never logs email
//   bodies, recipient addresses in full, or credentials.
//
// Design decisions (from Step G + audit):
//   - Uses supabaseAdmin import (not inline factory)
//   - Uses update-then-select for atomic claiming (no new RPC needed)
//   - Uses sendEmailDetailed() from lib/email (File #4)
//   - Idempotency keys are set at insert time (create-ticket, reply-to-ticket,
//     admin-reply-to-ticket). We never re-send a 'sent' row.

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { sendEmailDetailed } from '@/lib/email';

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Config
// ------------------------------------------------------------

const BATCH_SIZE = 20;
const MAX_ATTEMPTS = 5;

/**
 * Exponential backoff in seconds, per attempt number.
 *   attempt 1 fails → wait 60s    (1 min)
 *   attempt 2 fails → wait 300s   (5 min)
 *   attempt 3 fails → wait 900s   (15 min)
 *   attempt 4 fails → wait 3600s  (1 hr)
 *   attempt 5 fails → dead (no more retries)
 *
 * Chosen to align with the 5-min cron interval: attempt 1's
 * 60s wait means the very next tick will pick it up again
 * (with a bit of jitter absorbed by the tick cadence).
 */
function backoffSeconds(attempt: number): number {
  const table = [60, 300, 900, 3600, 0];
  return table[Math.min(attempt, table.length - 1)] ?? 0;
}

// ------------------------------------------------------------
// Auth (verbatim from archive-jobs/route.ts, per Step G)
// ------------------------------------------------------------

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== 'production';
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${secret}`) return true;

  const url = new URL(request.url);
  const querySecret = url.searchParams.get('secret');
  if (querySecret === secret) return true;

  return false;
}

// ------------------------------------------------------------
// Row shape
// ------------------------------------------------------------

interface OutboxRow {
  id: string;
  to_email: string;
  to_name: string | null;
  template: string;
  payload: Record<string, unknown>;
  idempotency_key: string;
  status: 'pending' | 'sent' | 'failed' | 'dead';
  attempts: number;
  last_error: string | null;
  next_attempt_at: string;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

// ------------------------------------------------------------
// Template dispatch
// ------------------------------------------------------------
//
// The payload stored in email_outbox contains everything the
// template function needs, minus `to_email`/`to_name` (which
// come from the row itself). This switch maps template names
// to the template functions in lib/email/index.ts.
//
// If a template name has no case here, the row is marked dead
// immediately (unrecognized template = permanent failure).
//
// The functions from lib/email/index.ts have typed payloads.
// The stored payload is `Record<string, unknown>`, so we cast
// per-case. Runtime safety comes from these functions being
// pure HTML template builders — if a field is missing, they
// produce undefined in the string, which is ugly but not
// destructive. We accept this in exchange for keeping the
// dispatcher simple.

async function dispatchTemplate(
  template: string,
  payload: Record<string, unknown>,
  toEmail: string,
): Promise<{ delivered: boolean; id?: string; error?: string }> {
  // Lazy import to keep the module boundary clean and avoid
  // circular dependency risk with lib/email
  const email = await import('@/lib/email');

  switch (template) {
    case 'support_ticket_created_user':
      return email.sendSupportTicketCreatedUserEmail(
        payload as unknown as Parameters<
          typeof email.sendSupportTicketCreatedUserEmail
        >[0],
      );

    case 'support_ticket_created_admin':
      return email.sendSupportTicketCreatedAdminEmail(
        payload as unknown as Parameters<
          typeof email.sendSupportTicketCreatedAdminEmail
        >[0],
      );

    case 'support_reply_notification_user':
    case 'support_reply_notification_admin':
      return email.sendSupportReplyNotificationEmail(
        payload as unknown as Parameters<
          typeof email.sendSupportReplyNotificationEmail
        >[0],
      );

    default:
      return {
        delivered: false,
        error: `Unknown template: ${template}`,
      };
  }
}

// ------------------------------------------------------------
// Claim helper — atomic update-then-select
// ------------------------------------------------------------
//
// We can't rely on a custom RPC (no claim_email_batch function
// exists in the DB, and Step G decided not to create one). So
// we use a two-step atomic-ish approach:
//
//   1. Read candidate IDs (pending rows due now)
//   2. UPDATE the candidate rows to a transient 'sending' status
//      WHERE id IN (...) AND status = 'pending'
//   3. SELECT the rows that successfully moved to 'sending'
//
// The UPDATE in step 2 is atomic in Postgres at the row level.
// If two cron invocations race:
//   - Invocation A: UPDATE id=X SET status='sending' WHERE status='pending' → 1 row
//   - Invocation B: UPDATE id=X SET status='sending' WHERE status='pending' → 0 rows (X is no longer pending)
// Only one invocation "wins" each row. The loser sees an empty update.
//
// We use 'sending' as a transient status. If the worker crashes
// mid-flight (before finalizing to sent/failed), the row stays
// 'sending' forever. To recover, we sweep stale 'sending' rows
// (older than STALE_SENDING_SECONDS) back to 'pending' at the
// start of each tick. This is a standard "visibility timeout"
// pattern.
//
// The `status` CHECK constraint on email_outbox must include
// 'sending'. Our migration defined: pending, sent, failed, dead.
// We're adding 'sending' — see migration addendum at the bottom.

const STALE_SENDING_SECONDS = 300; // 5 min — matches cron cadence

async function sweepStaleSending(): Promise<number> {
  const cutoff = new Date(
    Date.now() - STALE_SENDING_SECONDS * 1000,
  ).toISOString();

  // Find rows stuck in 'sending' for too long, move back to 'pending'
  const { data, error } = await supabaseAdmin
    .from('email_outbox')
    .update({ status: 'pending', updated_at: new Date().toISOString() })
    .eq('status', 'sending')
    .lt('updated_at', cutoff)
    .select('id');

  if (error) {
    console.warn('[dispatch-emails] stale sweep failed:', error.message);
    return 0;
  }

  return data?.length ?? 0;
}

async function claimBatch(): Promise<OutboxRow[]> {
  const nowIso = new Date().toISOString();

  // --------------------------------------------------------
  // 1. Read candidate IDs
  // --------------------------------------------------------
  const { data: candidates, error: candidatesError } = await supabaseAdmin
    .from('email_outbox')
    .select('id')
    .eq('status', 'pending')
    .lte('next_attempt_at', nowIso)
    .order('next_attempt_at', { ascending: true })
    .limit(BATCH_SIZE);

  if (candidatesError) {
    throw new Error(`candidate read failed: ${candidatesError.message}`);
  }

  const candidateIds = (candidates ?? []).map((c) => c.id);
  if (candidateIds.length === 0) return [];

  // --------------------------------------------------------
  // 2. Atomically claim them (only rows still 'pending')
  // --------------------------------------------------------
  const { data: claimed, error: claimError } = await supabaseAdmin
    .from('email_outbox')
    .update({
      status: 'sending',
      updated_at: nowIso,
    })
    .eq('status', 'pending')
    .in('id', candidateIds)
    .select('*');

  if (claimError) {
    throw new Error(`claim update failed: ${claimError.message}`);
  }

  return (claimed ?? []) as OutboxRow[];
}

// ------------------------------------------------------------
// Main handler
// ------------------------------------------------------------

export async function GET(request: Request) {
  // ----------------------------------------------------------
  // 1. Auth
  // ----------------------------------------------------------
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // --------------------------------------------------------
    // 2. Sweep stale 'sending' rows (crash recovery)
    // --------------------------------------------------------
    const swept = await sweepStaleSending();

    // --------------------------------------------------------
    // 3. Claim a batch
    // --------------------------------------------------------
    const batch = await claimBatch();

    if (batch.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No pending emails.',
        swept,
        processed: 0,
        sent: 0,
        failed: 0,
        dead: 0,
        timestamp: new Date().toISOString(),
      });
    }

    // --------------------------------------------------------
    // 4. Process each row independently
    // --------------------------------------------------------
    let sent = 0;
    let failed = 0;
    let dead = 0;

    // Use Promise.allSettled to never abort the batch on a
    // single error. Concurrency is bounded by BATCH_SIZE (20)
    // which is fine for Resend's rate limits (100 req/s on
    // free tier, 500/s on paid).
    const results = await Promise.allSettled(
      batch.map(async (row) => {
        try {
          // ------------------------------------------------
          // Send the email
          // ------------------------------------------------
          const result = await dispatchTemplate(
            row.template,
            row.payload,
            row.to_email,
          );

          const nowIso = new Date().toISOString();

          if (result.delivered) {
            // ----------------------------------------------
            // Success → mark sent
            // ----------------------------------------------
            const { error: markSentError } = await supabaseAdmin
              .from('email_outbox')
              .update({
                status: 'sent',
                sent_at: nowIso,
                updated_at: nowIso,
                attempts: row.attempts + 1,
                last_error: null,
              })
              .eq('id', row.id);

            if (markSentError) {
              console.error(
                '[dispatch-emails] failed to mark sent (row will be swept back to pending):',
                markSentError.message,
                { rowId: row.id, template: row.template },
              );
              return { id: row.id, outcome: 'error' as const };
            }

            return { id: row.id, outcome: 'sent' as const };
          }

          // ------------------------------------------------
          // Delivery failed → decide retry vs dead
          // ------------------------------------------------
          const nextAttempt = row.attempts + 1;
          const isDead = nextAttempt >= MAX_ATTEMPTS;
          const backoff = backoffSeconds(row.attempts);

          const update: Record<string, unknown> = {
            attempts: nextAttempt,
            last_error: (result.error || 'unknown').slice(0, 500),
            updated_at: nowIso,
          };

          if (isDead) {
            update.status = 'dead';
          } else {
            update.status = 'pending';
            update.next_attempt_at = new Date(
              Date.now() + backoff * 1000,
            ).toISOString();
          }

          const { error: markFailedError } = await supabaseAdmin
            .from('email_outbox')
            .update(update)
            .eq('id', row.id);

          if (markFailedError) {
            console.error(
              '[dispatch-emails] failed to update failure state:',
              markFailedError.message,
              { rowId: row.id, template: row.template },
            );
            return { id: row.id, outcome: 'error' as const };
          }

          return {
            id: row.id,
            outcome: isDead ? ('dead' as const) : ('retry' as const),
          };
        } catch (err) {
          // ------------------------------------------------
          // Unexpected exception → treat as retryable
          // ------------------------------------------------
          console.error(
            '[dispatch-emails] exception processing row:',
            err instanceof Error ? err.message : 'unknown',
            { rowId: row.id, template: row.template },
          );

          const nextAttempt = row.attempts + 1;
          const isDead = nextAttempt >= MAX_ATTEMPTS;
          const backoff = backoffSeconds(row.attempts);

          const update: Record<string, unknown> = {
            attempts: nextAttempt,
            last_error: (err instanceof Error
              ? err.message
              : 'unknown exception'
            ).slice(0, 500),
            updated_at: new Date().toISOString(),
          };

          if (isDead) {
            update.status = 'dead';
          } else {
            update.status = 'pending';
            update.next_attempt_at = new Date(
              Date.now() + backoff * 1000,
            ).toISOString();
          }

          try {
            await supabaseAdmin
              .from('email_outbox')
              .update(update)
              .eq('id', row.id);
          } catch (updateErr) {
            console.error(
              '[dispatch-emails] failed to update exception state:',
              updateErr,
            );
          }

          return { id: row.id, outcome: 'error' as const };
        }
      }),
    );

    // --------------------------------------------------------
    // 5. Tally results
    // --------------------------------------------------------
    for (const r of results) {
      if (r.status === 'fulfilled') {
        if (r.value.outcome === 'sent') sent++;
        else if (r.value.outcome === 'retry') failed++;
        else if (r.value.outcome === 'dead') dead++;
        // 'error' outcomes: row state could be 'sending' or updated;
        // sweep will recover any stuck ones next tick
      } else {
        // Promise.allSettled shouldn't reject since we catch inside,
        // but belt and braces
        console.error(
          '[dispatch-emails] settled promise rejected:',
          r.reason,
        );
      }
    }

    // --------------------------------------------------------
    // 6. Return summary
    // --------------------------------------------------------
    return NextResponse.json({
      success: true,
      swept,
      processed: batch.length,
      sent,
      failed,
      dead,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(
      '[dispatch-emails] unexpected error:',
      err instanceof Error ? err.message : 'unknown',
    );

    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
