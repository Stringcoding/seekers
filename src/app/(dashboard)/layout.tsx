// src/app/(dashboard)/layout.tsx
//
// Server-side dashboard guard.
//
// This layout wraps every route under /dashboard/* and runs on
// the server BEFORE any HTML is sent to the browser. It ensures
// only authenticated users receive dashboard markup.

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';
import { DashboardHeader } from '@/components/layout/dashboard-header';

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
    redirect('/sign-in?redirect=/dashboard');
  }

  // Authenticated — render the header and the dashboard tree.
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
