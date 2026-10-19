'use client';

import { useState } from 'react';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Sidebar } from '@/components/layout/sidebar';
import { useRequireAuth } from '@/providers/auth-provider';
import { Loader2 } from 'lucide-react';

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const { loading, isAuthenticated } = useRequireAuth(
    '/sign-in?redirect=/dashboard'
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background">
      {/* Mobile Sidebar */}
      <Sidebar
        isMobile
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Desktop Sidebar */}
      <Sidebar isMobile={false} />

      {/* Main Dashboard Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardHeader
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1600px] min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
