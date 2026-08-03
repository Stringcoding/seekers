import { Metadata } from 'next';
import { Suspense } from 'react';
import AdminCompaniesPage from '@/components/admin/companies/company-management';

// ============================================
// METADATA - For SEO
// ============================================

export const metadata: Metadata = {
  title: 'Company Management | Admin Dashboard',
  description: 'Manage AI companies, verification badges, and platform listings',
};

// ============================================
// LOADING COMPONENT
// ============================================

function CompaniesLoading() {
  return (
    <div className="min-h-screen p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-card/40 backdrop-blur-xl border border-border/40 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 w-16 h-16 animate-pulse" />
          <div>
            <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
            <div className="h-4 w-64 bg-muted rounded-lg mt-1 animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-10 w-24 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 w-24 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 w-32 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="p-4 rounded-2xl bg-card/30 border-border/40">
            <div className="h-3 w-12 bg-muted rounded animate-pulse" />
            <div className="h-8 w-12 bg-muted rounded mt-1 animate-pulse" />
          </div>
        ))}
      </div>

      {/* Search & Filters Skeleton */}
      <div className="p-4 rounded-2xl bg-card/40 backdrop-blur-xl border-border/40">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          <div className="h-10 w-full lg:w-96 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 w-24 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 w-24 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 w-40 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="p-6 rounded-2xl bg-card/30 border-border/40">
            <div className="flex items-start justify-between mb-4">
              <div className="h-4 w-4 bg-muted rounded animate-pulse" />
              <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
            </div>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-muted rounded-2xl animate-pulse" />
              <div className="flex-1">
                <div className="h-5 w-32 bg-muted rounded animate-pulse" />
                <div className="h-3 w-24 bg-muted rounded mt-1 animate-pulse" />
              </div>
            </div>
            <div className="h-8 w-full bg-muted rounded mt-3 animate-pulse" />
            <div className="flex gap-2 mt-3">
              <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
              <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border/30">
              <div className="text-center">
                <div className="h-6 w-8 mx-auto bg-muted rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted rounded mt-1 animate-pulse" />
              </div>
              <div className="text-center">
                <div className="h-6 w-8 mx-auto bg-muted rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted rounded mt-1 animate-pulse" />
              </div>
              <div className="text-center">
                <div className="h-6 w-8 mx-auto bg-muted rounded animate-pulse" />
                <div className="h-3 w-12 mx-auto bg-muted rounded mt-1 animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================

/**
 * Admin Companies Management Page
 * 
 * Features:
 * - Full CRUD operations for companies
 * - Logo upload to Supabase Storage
 * - Verification badge toggle
 * - Featured status toggle
 * - Bulk actions (verify, feature, delete)
 * - Export to CSV
 * - Search and filters
 * - Grid/List view modes
 * - Real-time stats
 */
export default function CompaniesPage() {
  return (
    <Suspense fallback={<CompaniesLoading />}>
      <AdminCompaniesPage />
    </Suspense>
  );
}