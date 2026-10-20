// src/app/(dashboard)/dashboard/layout.tsx

'use client';

import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="w-full">
      <ErrorBoundary
        variant="hero"
        showReport={true}
        onError={(error) => console.error('Dashboard Academy error:', error)}
        onReset={() => window.location.reload()}
      >
        {children}
      </ErrorBoundary>
    </div>
  );
}
