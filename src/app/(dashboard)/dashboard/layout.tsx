// src/app/(dashboard)/dashboard/layout.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Target,
  Award,
  BarChart3,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Clock,
  CheckCircle2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// ... (Keep your ACADEMY_NAV_ITEMS and AcademySidebar component exactly as they are)
// ... (Keep the rest of the sidebar logic exactly as it is)

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const prevPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    if (isMobileMenuOpen && prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      setIsMobileMenuOpen(false);
    }
    prevPathnameRef.current = pathname;
  }, [pathname, isMobileMenuOpen]);

  if (authLoading) return <div className="p-8 text-center text-muted-foreground">Loading layout...</div>;
  if (!user) return null;

  const pathSegments = pathname?.split('/').filter(Boolean) || [];
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { href, label };
  });

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-background relative overflow-x-hidden">
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      <div className={cn("fixed top-16 bottom-0 left-0 z-40 transition-transform duration-300 ease-in-out lg:translate-x-0", isMobileMenuOpen ? "translate-x-0" : "-translate-x-full")}>
        <AcademySidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(!isCollapsed)}
          pathname={pathname || ''}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        />
      </div>

      <div className={cn("flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out", isCollapsed ? "lg:ml-16" : "lg:ml-64")}>
        
        {/* 🟢 CLEANED SUB-HEADER (Removed the duplicate hamburger menu) */}
        <header className="sticky top-16 z-30 border-b border-border/40 bg-background/95 backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-sm font-medium">
                <Link href="/dashboard/academy" className="text-muted-foreground hover:text-primary transition-colors">
                  Academy
                </Link>
                {breadcrumbs.slice(2).map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                    {index === breadcrumbs.slice(2).length - 1 ? (
                      <span className="text-foreground font-semibold">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="text-muted-foreground hover:text-primary transition-colors">
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5 rounded-xl text-xs text-foreground hover:text-primary hover:bg-primary/10">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Main</span>
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 bg-background/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
            <ErrorBoundary variant="hero" showReport={true} onError={(error) => console.error('Dashboard Academy error:', error)} onReset={() => window.location.reload()}>
              {children}
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
}
