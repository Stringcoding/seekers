'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Award,
  BarChart3,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

const NAV_ITEMS = [
  {
    label: 'My Learning',
    href: '/dashboard/academy',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: 'My Certificates',
    href: '/dashboard/academy/certificates',
    icon: <Award className="h-4 w-4" />,
  },
  {
    label: 'Learning Progress',
    href: '/dashboard/academy/progress',
    icon: <BarChart3 className="h-4 w-4" />,
  },
];

export default function DashboardAcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const { addError } = useToast();

  // Check auth
  useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in');
      addError('Please sign in to access your dashboard');
    }
  }, [user, loading, router, addError]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar */}
      <aside className="md:w-56 flex-shrink-0">
        <div className="sticky top-20 space-y-1">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-3">
            Academy
          </h3>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link href="/dashboard" className="hover:text-primary transition-colors">
            Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">Academy</span>
        </div>
        {children}
      </div>
    </div>
  );
}