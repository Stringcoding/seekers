// src/components/layout/dashboard-header.tsx
'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="flex h-16 items-center px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-primary/80 shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold font-heading text-foreground tracking-tight">
              AI<span className="text-primary">Seeker</span>
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider leading-none">
              Dashboard
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
