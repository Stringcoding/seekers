// src/app/(dashboard)/layout.tsx
//
// Server-side dashboard guard.
//
// This layout wraps every route under /dashboard/* and runs on
// the server BEFORE any HTML is sent to the browser. It ensures
// only authenticated users receive dashboard markup.
//
// The client-side guard inside
// `src/app/(dashboard)/dashboard/layout.tsx` is deliberately
// retained as defense in depth.
//
// SECURITY NOTES
// --------------
//   - No role restriction here. Any authenticated user may
//     access their own dashboard. Role checks belong only to
//     admin routes.
//   - We never log tokens, emails, or session values.
//   - On unexpected Supabase errors we fail closed and send the
//     user to sign-in rather than allowing the request through.
//   - The user-scoped SSR client is used. No service-role key
//     is involved, so RLS still applies to every query.

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';

/**
 * Protected route: never index, never follow.
 * This is the authoritative signal — robots.txt disallow is
 * only advisory.
 */
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    // No session — send them to sign in, preserving the target.
    // The sign-in page reads `redirect` and forwards the user
    // back to /dashboard after successful authentication.
    redirect('/sign-in?redirect=/dashboard');
  }

  // Authenticated — render the existing dashboard tree.
  // `children` here is `src/app/(dashboard)/dashboard/layout.tsx`,
  // which is the existing client component that renders the
  // dashboard chrome.
  return <>{children}</>;
}
