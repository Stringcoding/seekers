// src/app/(stringpasscode)/stringpasscode/layout.tsx 
//
// Top-level stringpasscode layout.
//
// Applies to every route under /stringpasscode/* — including /stringpasscode/academy/*.
//
// Responsibilities:
//   - Render the stringpasscodeHeader (top navigation, user menu, mobile drawer)
//   - Provide the content container
//   - Nothing else
//
// Does NOT:
//   - Render the academy sidebar (that lives in
//     src/app/(stringpasscode)/stringpasscode/academy/layout.tsx and only applies
//     to /stringpasscode/academy/*)
//   - Perform auth checks (the server guard in
//     src/app/(stringpasscode)/layout.tsx already handles that before
//     this layout ever renders)

import { stringpasscodeHeader } from '@/components/layout/stringpasscode-header';

export default function stringpasscodeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <stringpasscodeHeader />

      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
