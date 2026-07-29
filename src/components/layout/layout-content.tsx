'use client';

import { usePathname } from 'next/navigation';
import Header from './header';
import AdminHeader from './admin-header'; // ✅ New component for admin
import Footer from './footer';
import { cn } from '@/lib/utils/cn';

interface LayoutContentProps {
  children: React.ReactNode;
}

export function LayoutContent({ children }: LayoutContentProps) {
  const pathname = usePathname();
  
  // ✅ Define routes where header and footer should be hidden
  const hideHeaderFooterRoutes = [
    '/sign-in',
    '/sign-up',
  ];
  
  // ✅ Define admin routes (show admin header instead of regular header)
  const adminRoutes = [
    '/admin',
  ];
  
  const shouldHideHeaderFooter = hideHeaderFooterRoutes.some((route) => 
    pathname === route || pathname?.startsWith(route)
  );
  
  const isAdminRoute = adminRoutes.some((route) => 
    pathname === route || pathname?.startsWith(route)
  );
  
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Skip to main content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md"
      >
        Skip to main content
      </a>

      {/* ✅ Conditionally render appropriate header */}
      {!shouldHideHeaderFooter && isAdminRoute && <AdminHeader />}
      {!shouldHideHeaderFooter && !isAdminRoute && <Header />}

      <main 
        id="main-content" 
        className={cn(
          "flex-1",
          // ✅ Add padding-top only when header is visible
          !shouldHideHeaderFooter && "pt-16 md:pt-20"
        )}
      >
        {children}
      </main>

      {/* ✅ Conditionally render Footer */}
      {!shouldHideHeaderFooter && <Footer />}
    </div>
  );
}