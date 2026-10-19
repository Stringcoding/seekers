// src/app/(dashboard)/layout.tsx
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

  const { loading, isAuthenticated } = useRequireAuth('/sign-in?redirect=/dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-background">
      
      {/* 🟢 CSS HACK TO KILL THE FLOATING GRID ICON */}
      <style dangerouslySetInnerHTML={{__html: `
        /* Hide the Next.js dev tools indicator if it's showing */
        nextjs-portal { display: none !important; }
        
        /* Hide any floating absolute element in the top right that isn't part of the header */
        body > div[style*="position: fixed"] { display: none !important; }
      `}} />

      {/* Mobile Sidebar Overlay */}
      <Sidebar 
        isMobile={true} 
        isOpen={isMobileSidebarOpen} 
        onClose={() => setIsMobileSidebarOpen(false)} 
      />

      {/* Desktop Sidebar */}
      <Sidebar isMobile={false} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader onMenuClick={() => setIsMobileSidebarOpen(true)} />
        
        <main className="flex-1 p-4 sm:p-6 lg:p-8 relative">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>

    </div>
  );
}
