// src/components/layout/layout-content.tsx

'use client';

import React, { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

// ============================================================
// TYPES
// ============================================================

interface LayoutContentProps {
  children: React.ReactNode;
  className?: string;
}

// ============================================================
// ROUTE CLASSIFICATION
// ============================================================
//
// LayoutContent renders globally from the root layout, so it
// must decide at runtime whether to show public chrome.
//
//   PUBLIC    -> Header + Footer
//   PROTECTED -> no chrome (dashboard / admin own their own)
//   AUTH      -> no chrome at all
//
// Only these prefixes suppress the public chrome. Everything
// else — including `/` and every (public) route — renders the
// header and footer exactly as before.

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/admin',
] as const;

const AUTH_PREFIXES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/auth',
] as const;

function matchesPrefix(
  pathname: string,
  prefixes: readonly string[]
): boolean {
  return prefixes.some(
    (prefix) =>
      pathname === prefix ||
      pathname.startsWith(`${prefix}/`)
  );
}

function shouldRenderPublicChrome(pathname: string): boolean {
  if (matchesPrefix(pathname, PROTECTED_PREFIXES)) return false;
  if (matchesPrefix(pathname, AUTH_PREFIXES)) return false;
  return true;
}

// ============================================================
// COMPONENT
// ============================================================

export function LayoutContent({
  children,
  className,
}: LayoutContentProps) {
  const pathname = usePathname();

  const renderChrome = useMemo(
    () => shouldRenderPublicChrome(pathname ?? '/'),
    [pathname]
  );

  // ----------------------------------------------------------
  // CHROME-LESS ROUTES
  // ----------------------------------------------------------
  //
  // /dashboard/* and /admin/* return children untouched.
  // Their own layouts supply whatever chrome they need.
  //
  // /sign-in, /sign-up, /forgot-password, /reset-password,
  // /verify-email, /auth/* also return bare children.

  if (!renderChrome) {
    return <>{children}</>;
  }

  // ----------------------------------------------------------
  // PUBLIC CHROME
  // ----------------------------------------------------------
  //
  // Header renders its own mobile drawer, so no separate
  // MobileNav component is mounted here.

  return (
    <div
      className={cn(
        'relative flex min-h-screen flex-col bg-background',
        className
      )}
    >
      <Header />

      <main className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}

export default LayoutContent;
