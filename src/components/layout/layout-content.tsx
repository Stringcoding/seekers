'use client';

import { usePathname } from 'next/navigation';
import Header from './header';
import Footer from './footer';
import { cn } from '@/lib/utils/cn';

// ✅ Dynamic import for AdminHeader to avoid potential issues
import dynamic from 'next/dynamic';

const AdminHeader = dynamic(() => import('./admin-header'), {
  ssr: false,
  loading: () => (
    <div className="h-16 border-b border-white/10 dark:border-white/5 bg-background/80 backdrop-blur-xl animate-pulse" />
  ),
});

interface LayoutContentProps {
  children: React.ReactNode;
}

export function LayoutContent({ children }: LayoutContentProps) {
  const pathname = usePathname() || '';
  
  // ✅ Routes where header and footer should be hidden (auth pages)
  const hideHeaderFooterRoutes = [
    '/sign-in',
    '/sign-up',
    '/forgot-password',
    '/reset-password',
  ];
  
  // ✅ Admin routes (show admin header instead of regular header)
  const adminRoutes = [
    '/admin',
  ];
  
  // ✅ Dashboard routes
  const dashboardRoutes = [
    '/dashboard',
  ];
  
  const shouldHideHeaderFooter = hideHeaderFooterRoutes.some((route) => 
    pathname === route || pathname.startsWith(route)
  );
  
  const isAdminRoute = adminRoutes.some((route) => 
    pathname === route || pathname.startsWith(route)
  );
  
  const isDashboardRoute = dashboardRoutes.some((route) => 
    pathname === route || pathname.startsWith(route)
  );
  
  // Determine which header to show
  const showAdminHeader = !shouldHideHeaderFooter && isAdminRoute;
  const showRegularHeader = !shouldHideHeaderFooter && !isAdminRoute;
  const showFooter = !shouldHideHeaderFooter;
  
  return (
    <div className="relative flex min-h-screen flex-col bg-background selection:bg-primary/25 selection:text-primary">
      {/* Ambient enterprise background glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-primary/8 via-primary/2 to-transparent pointer-events-none blur-3xl -z-10" />

      {/* Skip to main content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2.5 focus:rounded-xl focus:shadow-xl focus:ring-4 focus:ring-primary/40 transition-all font-semibold text-xs tracking-wide"
      >
        Skip to main content
      </a>

      {/* ✅ Conditionally render appropriate header */}
      {showAdminHeader && <AdminHeader />}
      {showRegularHeader && <Header />}

      <main 
        id="main-content" 
        className={cn(
          "flex-1 flex flex-col transition-all duration-300 w-full",
          // ✅ Add padding-top only when header is visible
          !shouldHideHeaderFooter && "pt-16 md:pt-20"
        )}
      >
        {children}
      </main>

      {/* ✅ Conditionally render Footer */}
      {showFooter && <Footer />}
    </div>
  );
}

export default LayoutContent;