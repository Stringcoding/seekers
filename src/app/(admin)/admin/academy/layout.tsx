// app/(admin)/admin/academy/layout.tsx

'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  Users,
  Award,
  Plus,
  BarChart3,
  Settings,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';

const NAV_ITEMS = [
  {
    label: 'Overview',
    href: '/admin/academy',
    icon: <GraduationCap className="h-4 w-4" />,
  },
  {
    label: 'Courses',
    href: '/admin/academy/courses',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: 'Create Course',
    href: '/admin/academy/new',
    icon: <Plus className="h-4 w-4" />,
  },
  {
    label: 'Enrollments',
    href: '/admin/academy/enrollments',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Certificates',
    href: '/admin/academy/certificates',
    icon: <Award className="h-4 w-4" />,
  },
  {
    label: 'Analytics',
    href: '/admin/academy/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
];

export default function AcademyAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, loading } = useAuth();
  const { addError } = useToast();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/');
      addError('Access denied. Admin privileges required.');
    }
  }, [user, loading, isAdmin, router, addError]);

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

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r bg-card/50 backdrop-blur-sm flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <h1 className="font-bold text-lg">Academy</h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Course Management</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all',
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
        </nav>

        <div className="p-4 border-t">
          <Link href="/admin">
            <Button variant="outline" size="sm" className="w-full text-xs gap-2">
              <Settings className="h-3.5 w-3.5" />
              Admin Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link href="/admin" className="hover:text-primary transition-colors">
              Admin
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">Academy</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}