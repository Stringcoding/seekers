// app/(admin)/admin/companies/page.tsx

import { Metadata } from 'next';
import { Suspense } from 'react';
import AdminCompaniesPage from '@/components/admin/companies/company-management';
import { headers } from 'next/headers';

export const metadata: Metadata = {
  title: 'Company Management | Admin Dashboard',
  description: 'Manage AI companies, verification badges, and platform listings',
};

// ✅ FIX 1: Remove revalidate - we'll handle caching differently
// export const revalidate = 300; // ❌ REMOVE THIS

// ✅ FIX 2: Add dynamic = 'force-dynamic' or use 'auto' (default)
export const dynamic = 'auto';

// ✅ FIX 3: Optionally add fetch cache control
export const fetchCache = 'default-cache';

function CompaniesLoading() {
  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-6 md:py-10 space-y-8 max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/50 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="flex items-center gap-5 relative z-10">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 w-16 h-16 sm:w-20 sm:h-20 shrink-0 animate-pulse" />
          <div className="space-y-2">
            <div className="h-7 sm:h-9 w-48 sm:w-64 bg-muted/80 rounded-xl animate-pulse" />
            <div className="h-4 w-56 sm:w-80 bg-muted/60 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 relative z-10 pt-2 lg:pt-0">
          <div className="h-11 w-28 bg-muted/80 rounded-xl animate-pulse" />
          <div className="h-11 w-28 bg-muted/80 rounded-xl animate-pulse" />
          <div className="h-11 w-36 bg-muted/80 rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3 sm:gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="p-4 rounded-2xl bg-card/40 backdrop-blur-md border border-border/40 shadow-sm transition-all duration-300">
            <div className="h-3 w-14 bg-muted/60 rounded animate-pulse" />
            <div className="h-7 w-10 bg-muted/90 rounded-lg mt-2 animate-pulse" />
          </div>
        ))}
      </div>

      {/* Search & Filters Skeleton */}
      <div className="p-4 sm:p-5 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-3.5">
          <div className="h-11 w-full lg:w-96 bg-muted/80 rounded-xl animate-pulse" />
          <div className="h-11 w-full sm:w-28 bg-muted/80 rounded-xl animate-pulse" />
          <div className="h-11 w-full sm:w-28 bg-muted/80 rounded-xl animate-pulse" />
          <div className="h-11 w-full sm:w-44 lg:ml-auto bg-muted/80 rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-lg space-y-4 transition-all duration-300">
            <div className="flex items-start justify-between">
              <div className="h-4 w-4 bg-muted/70 rounded-md animate-pulse" />
              <div className="h-8 w-8 bg-muted/70 rounded-full animate-pulse" />
            </div>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-muted/80 rounded-2xl shrink-0 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-36 bg-muted/80 rounded-lg animate-pulse" />
                <div className="h-3.5 w-24 bg-muted/60 rounded-md animate-pulse" />
              </div>
            </div>
            <div className="h-9 w-full bg-muted/70 rounded-xl animate-pulse" />
            <div className="flex items-center gap-2 pt-1">
              <div className="h-6 w-16 bg-muted/70 rounded-full animate-pulse" />
              <div className="h-6 w-20 bg-muted/70 rounded-full animate-pulse" />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border/30">
              <div className="text-center space-y-1.5">
                <div className="h-5 w-8 mx-auto bg-muted/80 rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted/50 rounded animate-pulse" />
              </div>
              <div className="text-center space-y-1.5">
                <div className="h-5 w-8 mx-auto bg-muted/80 rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted/50 rounded animate-pulse" />
              </div>
              <div className="text-center space-y-1.5">
                <div className="h-5 w-8 mx-auto bg-muted/80 rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted/50 rounded animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense fallback={<CompaniesLoading />}>
      <AdminCompaniesPage />
    </Suspense>
  );
}