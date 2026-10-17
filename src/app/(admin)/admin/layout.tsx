// src/app/(admin)/admin/layout.tsx 
//
// Top-level admin layout.
//
// Applies to every route under /admin/* — including /admin/academy/*.
//
// Responsibilities:
//   - Render the AdminHeader (top navigation, user menu, mobile drawer)
//   - Provide the content container
//   - Nothing else
//
// Does NOT:
//   - Render the academy sidebar (that lives in
//     src/app/(admin)/admin/academy/layout.tsx and only applies
//     to /admin/academy/*)
//   - Perform auth checks (the server guard in
//     src/app/(admin)/layout.tsx already handles that before
//     this layout ever renders)

import { AdminHeader } from '@/components/layout/admin-header';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminHeader />

      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
