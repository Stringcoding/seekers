'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  X,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  Sparkles,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

// Types
export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'loading' | 'premium';
export type ToastPosition = 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';

export interface Toast {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
  position?: ToastPosition;
  action?: {
    label: string;
    onClick: () => void;
  };
  icon?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  createdAt: number;
}

export interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => string;
  addSuccess: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  addError: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  addWarning: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  addInfo: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  addLoading: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  addPremium: (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => string;
  removeToast: (id: string) => void;
  updateToast: (id: string, toast: Partial<Omit<Toast, 'id' | 'createdAt'>>) => void;
  clearAll: () => void;
  clearSuccess: () => void;
  clearError: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: React.ReactNode;
  defaultPosition?: ToastPosition;
  defaultDuration?: number;
  maxToasts?: number;
  closeOnClick?: boolean;
  pauseOnHover?: boolean;
}

// Toast icon mapping
const getToastIcon = (variant: ToastVariant) => {
  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-destructive" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    info: <Info className="h-5 w-5 text-sky-500" />,
    loading: <Loader2 className="h-5 w-5 text-primary animate-spin" />,
    premium: <Sparkles className="h-5 w-5 text-primary" />,
  };
  return icons[variant] || icons.info;
};

// Toast color mapping
const getToastStyles = (variant: ToastVariant) => {
  const styles = {
    success: 'border-emerald-500/20 bg-emerald-500/10 dark:bg-emerald-500/20',
    error: 'border-destructive/20 bg-destructive/10 dark:bg-destructive/20',
    warning: 'border-amber-500/20 bg-amber-500/10 dark:bg-amber-500/20',
    info: 'border-sky-500/20 bg-sky-500/10 dark:bg-sky-500/20',
    loading: 'border-primary/20 bg-primary/10 dark:bg-primary/20',
    premium: 'border-primary/30 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 dark:from-primary/30 dark:via-primary/20 dark:to-primary/30',
  };
  return styles[variant] || styles.info;
};

// Position styles
const getPositionStyles = (position: ToastPosition): string => {
  const positions = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  };
  return positions[position] || positions['top-right'];
};

export const ToastProvider = ({
  children,
  defaultPosition = 'top-right',
  defaultDuration = 4000,
  maxToasts = 5,
  closeOnClick = true,
  pauseOnHover = true,
}: ToastProviderProps) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [paused, setPaused] = useState(false);

  // Generate unique ID
  const generateId = useCallback(() => {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Add toast
  const addToast = useCallback((toast: Omit<Toast, 'id' | 'createdAt'>): string => {
    const id = generateId();
    const newToast: Toast = {
      ...toast,
      id,
      createdAt: Date.now(),
      duration: toast.duration ?? defaultDuration,
      position: toast.position ?? defaultPosition,
      dismissible: toast.dismissible ?? true,
    };

    setToasts(prev => {
      // Remove oldest if exceeds max
      const updated = [...prev, newToast];
      if (updated.length > maxToasts) {
        return updated.slice(updated.length - maxToasts);
      }
      return updated;
    });

    // Auto dismiss
    if (newToast.duration > 0 && newToast.variant !== 'loading') {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }

    return id;
  }, [generateId, defaultDuration, defaultPosition, maxToasts]);

  // Remove toast
  const removeToast = useCallback((id: string) => {
    setToasts(prev => {
      const toast = prev.find(t => t.id === id);
      if (toast?.onDismiss) {
        toast.onDismiss();
      }
      return prev.filter(t => t.id !== id);
    });
  }, []);

  // Update toast
  const updateToast = useCallback((id: string, updates: Partial<Omit<Toast, 'id' | 'createdAt'>>) => {
    setToasts(prev =>
      prev.map(toast =>
        toast.id === id ? { ...toast, ...updates } : toast
      )
    );
  }, []);

  // Convenience methods
  const addSuccess = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'success', ...options });
  }, [addToast]);

  const addError = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'error', ...options });
  }, [addToast]);

  const addWarning = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'warning', ...options });
  }, [addToast]);

  const addInfo = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'info', ...options });
  }, [addToast]);

  const addLoading = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'loading', duration: 0, ...options });
  }, [addToast]);

  const addPremium = useCallback((message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
    return addToast({ message, variant: 'premium', ...options });
  }, [addToast]);

  // Clear all toasts
  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Clear by variant
  const clearSuccess = useCallback(() => {
    setToasts(prev => prev.filter(t => t.variant !== 'success'));
  }, []);

  const clearError = useCallback(() => {
    setToasts(prev => prev.filter(t => t.variant !== 'error'));
  }, []);

  // Group toasts by position
  const getToastsByPosition = useCallback(() => {
    const groups: Record<ToastPosition, Toast[]> = {
      'top-right': [],
      'top-left': [],
      'top-center': [],
      'bottom-right': [],
      'bottom-left': [],
      'bottom-center': [],
    };

    toasts.forEach(toast => {
      const position = toast.position || defaultPosition;
      if (groups[position]) {
        groups[position].push(toast);
      }
    });

    return groups;
  }, [toasts, defaultPosition]);

  const toastGroups = getToastsByPosition();

  // Render individual toast
  const renderToast = (toast: Toast) => {
    const isDismissible = toast.dismissible !== false;
    const icon = toast.icon || getToastIcon(toast.variant);

    return (
      <div
        key={toast.id}
        className={cn(
          'relative flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-sm transition-all duration-300',
          'animate-in slide-in-from-top-2 fade-in duration-300',
          'max-w-sm w-full',
          getToastStyles(toast.variant),
          closeOnClick && 'cursor-pointer hover:shadow-xl hover:scale-[1.02]',
          pauseOnHover && 'hover:opacity-90'
        )}
        onClick={() => {
          if (closeOnClick) {
            removeToast(toast.id);
          }
          if (toast.action) {
            toast.action.onClick();
          }
        }}
        onMouseEnter={() => pauseOnHover && setPaused(true)}
        onMouseLeave={() => pauseOnHover && setPaused(false)}
        role="alert"
        aria-live="polite"
      >
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {toast.title && (
            <div className="font-semibold text-sm text-foreground">
              {toast.title}
            </div>
          )}
          <div className="text-sm text-muted-foreground">
            {toast.message}
          </div>
          {toast.action && !closeOnClick && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.action?.onClick();
              }}
              className="mt-2 text-xs font-medium text-primary hover:text-primary-600 transition-colors"
            >
              {toast.action.label}
            </button>
          )}
        </div>

        {/* Close button */}
        {isDismissible && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeToast(toast.id);
            }}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-background/20 transition-colors"
            aria-label="Dismiss toast"
          >
            <X className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
          </button>
        )}

        {/* Progress bar */}
        {toast.duration && toast.duration > 0 && toast.variant !== 'loading' && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-foreground/10 rounded-b-xl overflow-hidden">
            <div
              className="h-full bg-primary/50 rounded-b-xl transition-all duration-[linear]"
              style={{
                width: '100%',
                animation: `shrink ${toast.duration}ms linear forwards`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
            />
          </div>
        )}
      </div>
    );
  };

  const value: ToastContextType = {
    toasts,
    addToast,
    addSuccess,
    addError,
    addWarning,
    addInfo,
    addLoading,
    addPremium,
    removeToast,
    updateToast,
    clearAll,
    clearSuccess,
    clearError,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Toast containers */}
      {Object.entries(toastGroups).map(([position, positionToasts]) => {
        if (positionToasts.length === 0) return null;

        return (
          <div
            key={position}
            className={cn(
              'fixed z-50 flex flex-col gap-2 pointer-events-none',
              getPositionStyles(position as ToastPosition),
              // Animation for container
              'transition-all duration-300'
            )}
          >
            {positionToasts.map(toast => (
              <div key={toast.id} className="pointer-events-auto w-full">
                {renderToast(toast)}
              </div>
            ))}
          </div>
        );
      })}

      {/* Add keyframe animation */}
      <style jsx>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </ToastContext.Provider>
  );
};

// Custom hook to use toast context
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// Utility hook for common toast patterns
export const useToastHelpers = () => {
  const toast = useToast();

  const showSuccess = useCallback((message: string, title?: string) => {
    return toast.addSuccess(message, { title });
  }, [toast]);

  const showError = useCallback((message: string, title?: string) => {
    return toast.addError(message, { title });
  }, [toast]);

  const showWarning = useCallback((message: string, title?: string) => {
    return toast.addWarning(message, { title });
  }, [toast]);

  const showInfo = useCallback((message: string, title?: string) => {
    return toast.addInfo(message, { title });
  }, [toast]);

  const showLoading = useCallback((message: string, title?: string) => {
    return toast.addLoading(message, { title });
  }, [toast]);

  const showPremium = useCallback((message: string, title?: string) => {
    return toast.addPremium(message, { title });
  }, [toast]);

  const showPromise = useCallback(async <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string;
    }
  ): Promise<T> => {
    const id = toast.addLoading(messages.loading);

    try {
      const result = await promise;
      toast.updateToast(id, {
        variant: 'success',
        message: messages.success,
        duration: 3000,
      });
      return result;
    } catch (error) {
      toast.updateToast(id, {
        variant: 'error',
        message: messages.error,
        duration: 5000,
      });
      throw error;
    }
  }, [toast]);

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading,
    showPremium,
    showPromise,
  };
};

export default ToastProvider;