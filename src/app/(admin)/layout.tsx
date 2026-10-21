// src/app/(admin)/layout.tsx
//  
// this is Server-side admin guard. 
//
// This layout wraps every route under /admin/* and runs on the
// server BEFORE any HTML is sent to the browser. It performs the
// same authentication and role checks as the client-side guard
// in `src/app/(admin)/admin/layout.tsx`, but earlier — so
// unauthorized users never receive admin HTML in the response.
//
// The client-side guard is deliberately retained as defense in
// depth. It also handles UX (toast messages) that the server
// guard cannot.
//
// SECURITY NOTES
// --------------
//   - Role is read EXCLUSIVELY from public.profiles.role.
//     Never from user_metadata or app_metadata, both of which
//     are user-editable.
//   - We never log the user's email, tokens, or session values.
//   - If Supabase returns an unexpected error, we fail closed
//     (redirect to sign-in) rather than open.
//   - No service-role key is used here. All queries go through
//     the user-scoped SSR client and respect RLS.

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';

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

export default async function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // 1. REQUIRE AUTHENTICATED USER
  // ----------------------------------------------------------

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    // No session — send them to sign in, preserving the target.
    redirect('/sign-in?redirect=/control-center');
  }

  // ----------------------------------------------------------
  // 2. REQUIRE ADMIN ROLE (from profiles table only)
  // ----------------------------------------------------------

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    // Fail closed. Log the error server-side and treat as
    // unauthorized — never as authorized.
    console.error(
      '[admin/guard] Failed to load profile role:',
      profileError.message
    );
    redirect('/');
  }

  const role = profile?.role ?? null;

  if (role !== 'admin' && role !== 'super_admin') {
    // Authenticated but not an admin. Bounce to home.
    redirect('/');
  }

  // ----------------------------------------------------------
  // 3. AUTHORIZED — RENDER THE EXISTING ADMIN TREE
  // ----------------------------------------------------------
  //
  // `children` here is `src/app/(admin)/admin/layout.tsx`,
  // which is the existing client component that renders the
  // admin chrome. It will run unchanged.

  return <>{children}</>;
}
