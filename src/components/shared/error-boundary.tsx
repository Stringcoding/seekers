'use client';

import React, { Component, ErrorInfo, ReactNode, useState, useEffect } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Home,
  ArrowLeft,
  Bug,
  Shield,
  Sparkles,
  Zap,
  Rocket,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  HelpCircle,
  ThumbsUp,
  Heart,
  Star,
  Award,
  Crown,
  Medal,
  Trophy,
  TrendingUp,
  Clock,
  Calendar,
  MapPin,
  DollarSign,
  Globe,
  Mail,
  Phone,
  MessageSquare,
  FileText,
  Link as LinkIcon,
  ExternalLink,
  Copy,
  Check,
  X,
  Menu,
  MoreHorizontal,
  Grid,
  LayoutGrid,
  List,
  Layers,
  Hash,
  Tag,
  Wifi,
  WifiOff,
  Server,
  Database,
  Cloud,
  CloudOff,
  Cpu,
  HardDrive,
  Box,
  Package,
  Archive,
  Folder,
  File,
  Monitor,
  Smartphone,
  Tablet,
  Laptop
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  fallbackComponent?: React.ComponentType<{ error: Error; reset: () => void }>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onReset?: () => void;
  resetKeys?: any[];
  variant?: 'default' | 'compact' | 'minimal' | 'hero';
  showDetails?: boolean;
  showReport?: boolean;
  showHome?: boolean;
  showReset?: boolean;
  className?: string;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    this.props.onError?.(error, errorInfo);

    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && this.props.resetKeys) {
      const shouldReset = this.props.resetKeys.some(
        (key, index) => key !== prevProps.resetKeys?.[index]
      );
      if (shouldReset) {
        this.reset();
      }
    }
  }

  reset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    this.props.onReset?.();
  };

  handleReport = () => {
    console.log('Reporting error:', {
      error: this.state.error,
      errorInfo: this.state.errorInfo,
      url: window.location.href,
      userAgent: navigator.userAgent,
    });
  };

  render() {
    const { hasError, error, errorInfo } = this.state;
    const {
      children,
      fallback,
      fallbackComponent: FallbackComponent,
      variant = 'default',
      showDetails = false,
      showReport = true,
      showHome = true,
      showReset = true,
      className,
    } = this.props;

    if (!hasError) {
      return children;
    }

    if (fallback) {
      return fallback;
    }

    if (FallbackComponent) {
      return <FallbackComponent error={error!} reset={this.reset} />;
    }

    const errorMessage = error?.message || 'Something went wrong';
    const errorStack = error?.stack || '';

    // Compact Variant
    if (variant === 'compact') {
      return (
        <Card className={cn(
          'p-5 text-center rounded-3xl',
          'bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border-destructive/20 shadow-xl shadow-destructive/5',
          className
        )}>
          <div className="flex flex-col items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive shadow-inner">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground tracking-tight">Something went wrong</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">{errorMessage}</p>
            </div>
            <div className="flex gap-2 mt-1">
              {showReset && (
                <Button size="sm" onClick={this.reset} className="rounded-xl gap-1.5 shadow-md bg-destructive hover:bg-destructive/90 text-white">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try Again
                </Button>
              )}
              {showHome && (
                <Button size="sm" variant="outline" asChild className="rounded-xl gap-1.5 border-white/20 bg-background/50 backdrop-blur-sm">
                  <a href="/">
                    <Home className="h-3.5 w-3.5 text-rose-500" />
                    Home
                  </a>
                </Button>
              )}
            </div>
          </div>
        </Card>
      );
    }

    // Minimal Variant
    if (variant === 'minimal') {
      return (
        <div className={cn(
          'inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl',
          'bg-destructive/10 backdrop-blur-xl border border-destructive/20 text-destructive shadow-sm',
          className
        )}>
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="text-xs font-semibold tracking-tight">{errorMessage}</span>
          {showReset && (
            <button
              onClick={this.reset}
              className="text-xs font-bold underline hover:opacity-80 transition-opacity ml-auto pl-2 text-foreground"
            >
              Try again
            </button>
          )}
        </div>
      );
    }

    // Hero Variant
    if (variant === 'hero') {
      return (
        <div className={cn(
          'min-h-[450px] flex items-center justify-center p-6 relative overflow-hidden',
          'bg-gradient-to-br from-destructive/10 via-background/60 to-background/40 backdrop-blur-3xl',
          className
        )}>
          {/* Ambient Glowing Blobs */}
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-destructive/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

          <Card className="max-w-md w-full p-8 text-center rounded-3xl border-destructive/30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl shadow-2xl shadow-destructive/10 relative z-10">
            <div className="flex flex-col items-center gap-5">
              <div className="p-4 rounded-3xl bg-destructive/10 border border-destructive/20 text-destructive shadow-lg animate-pulse">
                <Bug className="h-10 w-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-extrabold font-heading tracking-tight text-foreground">Oops! System Error</h2>
                <p className="text-sm text-muted-foreground">{errorMessage}</p>
                {showDetails && errorStack && (
                  <details className="mt-4 text-left group">
                    <summary className="text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground transition-colors p-2 rounded-xl bg-muted/50 border border-white/10">
                      View Technical Diagnostics
                    </summary>
                    <pre className="mt-2 p-3 bg-zinc-900 text-zinc-200 rounded-2xl text-[11px] overflow-auto max-h-40 font-mono shadow-inner border border-white/10">
                      {errorStack}
                    </pre>
                  </details>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                {showReset && (
                  <Button onClick={this.reset} className="rounded-2xl gap-2 flex-1 shadow-lg shadow-destructive/20 bg-destructive hover:bg-destructive/90 text-white font-semibold py-6">
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                )}
                {showHome && (
                  <Button variant="outline" asChild className="rounded-2xl gap-2 flex-1 border-white/20 bg-background/50 backdrop-blur-sm font-semibold py-6">
                    <a href="/">
                      <Home className="h-4 w-4 text-rose-500" />
                      Go Home
                    </a>
                  </Button>
                )}
              </div>
              {showReport && (
                <button
                  onClick={this.handleReport}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium underline underline-offset-4"
                >
                  Report this issue to support
                </button>
              )}
            </div>
          </Card>
        </div>
      );
    }

    // Default Variant with Glassmorphic Card
    return (
      <Card className={cn(
        'p-8 text-center max-w-lg mx-auto rounded-3xl',
        'bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border-destructive/25 shadow-2xl shadow-destructive/10',
        className
      )}>
        <div className="flex flex-col items-center gap-5">
          <div className="p-4 rounded-3xl bg-destructive/10 border border-destructive/20 text-destructive shadow-md">
            <AlertTriangle className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold font-heading tracking-tight text-foreground">
              Something went wrong
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              {errorMessage}
            </p>
            {showDetails && errorStack && (
              <details className="mt-4 text-left">
                <summary className="text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground p-2 rounded-xl bg-muted/40 border border-white/10">
                  Show technical details
                </summary>
                <pre className="mt-2 p-3 bg-zinc-900 text-zinc-200 rounded-2xl text-[11px] overflow-auto max-h-40 font-mono shadow-inner border border-white/10">
                  {errorStack}
                </pre>
              </details>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5 justify-center w-full pt-1">
            {showReset && (
              <Button onClick={this.reset} className="rounded-2xl gap-2 shadow-md shadow-destructive/20 bg-destructive hover:bg-destructive/90 text-white font-semibold px-5 py-5">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </Button>
            )}
            {showHome && (
              <Button variant="outline" asChild className="rounded-2xl gap-2 border-white/20 bg-background/50 backdrop-blur-sm font-semibold px-5 py-5">
                <a href="/">
                  <Home className="h-4 w-4 text-rose-500" />
                  Go Home
                </a>
              </Button>
            )}
            {showReport && (
              <Button
                variant="ghost"
                onClick={this.handleReport}
                className="rounded-2xl gap-2 font-medium hover:bg-destructive/10 text-muted-foreground hover:text-destructive px-4 py-5"
              >
                <Shield className="h-4 w-4" />
                Report Issue
              </Button>
            )}
          </div>
          <Badge variant="outline" className="rounded-xl text-[10px] text-muted-foreground font-mono bg-background/50 backdrop-blur-sm border-white/10 px-3 py-1">
            Error ID: {Math.random().toString(36).substring(2, 8).toUpperCase()}
          </Badge>
        </div>
      </Card>
    );
  }
}

// =============================================
// 2. ERROR BOUNDARY WITH RETRY
// =============================================

export interface ErrorBoundaryWithRetryProps extends ErrorBoundaryProps {
  maxRetries?: number;
  retryDelay?: number;
}

export const ErrorBoundaryWithRetry = ({
  maxRetries = 3,
  retryDelay = 1000,
  onReset,
  ...props
}: ErrorBoundaryWithRetryProps) => {
  const [retryCount, setRetryCount] = useState(0);

  const handleReset = () => {
    setRetryCount(prev => prev + 1);
    onReset?.();
  };

  return (
    <ErrorBoundary
      {...props}
      onReset={handleReset}
      resetKeys={[retryCount]}
    />
  );
};

// =============================================
// 3. ASYNC ERROR BOUNDARY
// =============================================

export interface AsyncErrorBoundaryProps extends ErrorBoundaryProps {
  loadingFallback?: ReactNode;
  onLoading?: () => void;
}

export const AsyncErrorBoundary = ({
  loadingFallback = (
    <div className="p-10 text-center rounded-3xl bg-white/40 dark:bg-zinc-950/40 backdrop-blur-xl border border-white/10 shadow-sm animate-pulse">
      <p className="text-sm font-semibold text-muted-foreground tracking-wide">Loading workspace...</p>
    </div>
  ),
  children,
  ...props
}: AsyncErrorBoundaryProps) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return loadingFallback;
  }

  return <ErrorBoundary {...props}>{children}</ErrorBoundary>;
};

// =============================================
// 4. EXPORTS
// =============================================

export default ErrorBoundary;