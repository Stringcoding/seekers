// src/app/(dashboard)/dashboard/layout.tsx

'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  Target,
  Award,
  BarChart3,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// NAVIGATION CONFIGURATION
// =============================================

const ACADEMY_NAV_ITEMS = [
  {
    label: 'Overview',
    href: '/dashboard/academy',
    icon: <Target className="h-4 w-4" />,
    exact: true,
  },
  {
    label: 'Assessments',
    href: '/dashboard/academy/assessments',
    icon: <Clock className="h-4 w-4" />,
  },
  {
    label: 'Results',
    href: '/dashboard/academy/results',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: 'Credentials',
    href: '/dashboard/academy/credentials',
    icon: <Award className="h-4 w-4" />,
    badge: 'Certified',
  },
];

// =============================================
// MAIN LAYOUT COMPONENT
// =============================================

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading layout...</div>;
  }

  if (!user) {
    return null;
  }

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname?.startsWith(href);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      
      {/* 🟢 CLEAN SUB-NAVIGATION TABS (Replaces the second sidebar) */}
      <div className="sticky top-0 z-20 border-b border-border/40 bg-background/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex items-center gap-2 py-4 border-b border-border/40">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="h-4 w-4" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">My Academy</h1>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto py-2">
            {ACADEMY_NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && (
                    <Badge className="text-[10px] px-1.5 py-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Page Content */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full animate-in fade-in-50 duration-300">
          <ErrorBoundary
            variant="hero"
            showReport={true}
            onError={(error) => console.error('Dashboard Academy error:', error)}
            onReset={() => window.location.reload()}
          >
            {children}
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
