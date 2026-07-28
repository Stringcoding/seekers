// providers/toast-provider.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils/cn';
import {
    X,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    Info,
    Loader2,
    Sparkles
} from 'lucide-react';

// =============================================
// 1. TYPES
// =============================================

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

// =============================================
// 2. CONTEXT
// =============================================

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// =============================================
// 3. HELPER STYLES & ICONS
// =============================================

const getToastIcon = (variant: ToastVariant) => {
    const icons = {
        success: (
            <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                <CheckCircle2 className="h-4 w-4" />
            </div>
        ),
        error: (
            <div className="p-1.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.3)]">
                <AlertCircle className="h-4 w-4" />
            </div>
        ),
        warning: (
            <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.3)]">
                <AlertTriangle className="h-4 w-4" />
            </div>
        ),
        info: (
            <div className="p-1.5 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 shadow-[0_0_12px_rgba(14,165,233,0.3)]">
                <Info className="h-4 w-4" />
            </div>
        ),
        loading: (
            <div className="p-1.5 rounded-xl bg-primary/20 text-primary border border-primary/30 shadow-[0_0_12px_rgba(var(--primary-rgb),0.3)]">
                <Loader2 className="h-4 w-4 animate-spin" />
            </div>
        ),
        premium: (
            <div className="p-1.5 rounded-xl bg-gradient-to-tr from-amber-500/30 via-purple-500/30 to-pink-500/30 text-amber-300 border border-amber-400/40 shadow-[0_0_15px_rgba(251,191,36,0.4)]">
                <Sparkles className="h-4 w-4" />
            </div>
        ),
    };
    return icons[variant] || icons.info;
};

const getToastStyles = (variant: ToastVariant) => {
    const styles = {
        success: cn(
            'border-emerald-500/30 dark:border-emerald-500/20',
            'bg-card/70 dark:bg-slate-900/80 backdrop-blur-2xl',
            'shadow-xl shadow-emerald-950/10 dark:shadow-emerald-950/30'
        ),
        error: cn(
            'border-rose-500/30 dark:border-rose-500/20',
            'bg-card/70 dark:bg-slate-900/80 backdrop-blur-2xl',
            'shadow-xl shadow-rose-950/10 dark:shadow-rose-950/30'
        ),
        warning: cn(
            'border-amber-500/30 dark:border-amber-500/20',
            'bg-card/70 dark:bg-slate-900/80 backdrop-blur-2xl',
            'shadow-xl shadow-amber-950/10 dark:shadow-amber-950/30'
        ),
        info: cn(
            'border-sky-500/30 dark:border-sky-500/20',
            'bg-card/70 dark:bg-slate-900/80 backdrop-blur-2xl',
            'shadow-xl shadow-sky-950/10 dark:shadow-sky-950/30'
        ),
        loading: cn(
            'border-white/20 dark:border-white/10',
            'bg-card/70 dark:bg-slate-900/80 backdrop-blur-2xl',
            'shadow-xl shadow-black/20'
        ),
        premium: cn(
            'border-amber-400/40 dark:border-amber-300/30',
            'bg-gradient-to-br from-card/80 via-card/60 to-amber-500/10 dark:from-slate-900/90 dark:via-slate-900/70 dark:to-amber-500/15',
            'backdrop-blur-2xl shadow-2xl shadow-amber-500/10'
        ),
    };
    return styles[variant] || styles.info;
};

const getProgressBarStyles = (variant: ToastVariant) => {
    const styles = {
        success: 'bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.5)]',
        error: 'bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.5)]',
        warning: 'bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
        info: 'bg-sky-500/80 shadow-[0_0_8px_rgba(14,165,233,0.5)]',
        loading: 'bg-primary/80 shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]',
        premium: 'bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 shadow-[0_0_10px_rgba(251,191,36,0.6)]',
    };
    return styles[variant] || styles.info;
};

const getPositionStyles = (position: ToastPosition): string => {
    const positions = {
        'top-right': 'top-4 right-4 sm:top-6 sm:right-6',
        'top-left': 'top-4 left-4 sm:top-6 sm:left-6',
        'top-center': 'top-4 left-1/2 -translate-x-1/2 sm:top-6',
        'bottom-right': 'bottom-4 right-4 sm:bottom-6 sm:right-6',
        'bottom-left': 'bottom-4 left-4 sm:bottom-6 sm:left-6',
        'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6',
    };
    return positions[position] || positions['top-right'];
};

// =============================================
// 4. PROVIDER COMPONENT
// =============================================

export interface ToastProviderProps {
    children: React.ReactNode;
    defaultPosition?: ToastPosition;
    defaultDuration?: number;
    maxToasts?: number;
    closeOnClick?: boolean;
    pauseOnHover?: boolean;
}

export const ToastProvider = ({
    children,
    defaultPosition = 'top-right',
    defaultDuration = 4000,
    maxToasts = 5,
    closeOnClick = false,
    pauseOnHover = true,
}: ToastProviderProps) => {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [paused, setPaused] = useState(false);
    const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

    // Generate unique ID
    const generateId = useCallback(() => {
        return `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }, []);

    // Remove toast
    const removeToast = useCallback((id: string) => {
        // Clear timeout if exists
        if (timeoutsRef.current.has(id)) {
            clearTimeout(timeoutsRef.current.get(id));
            timeoutsRef.current.delete(id);
        }

        setToasts((prev) => {
            const toast = prev.find((t) => t.id === id);
            if (toast?.onDismiss) {
                toast.onDismiss();
            }
            return prev.filter((t) => t.id !== id);
        });
    }, []);

    // Add toast
    const addToast = useCallback(
        (toast: Omit<Toast, 'id' | 'createdAt'>): string => {
            const id = generateId();
            const newToast: Toast = {
                ...toast,
                id,
                createdAt: Date.now(),
                duration: toast.duration ?? defaultDuration,
                position: toast.position ?? defaultPosition,
                dismissible: toast.dismissible ?? true,
            };

            setToasts((prev) => {
                const updated = [...prev, newToast];
                if (updated.length > maxToasts) {
                    // Remove the oldest toast
                    const oldest = updated.shift();
                    if (oldest) {
                        timeoutsRef.current.delete(oldest.id);
                    }
                    return updated;
                }
                return updated;
            });

            // Auto dismiss
            if (newToast.duration && newToast.duration > 0 && newToast.variant !== 'loading') {
                const timeout = setTimeout(() => {
                    removeToast(id);
                }, newToast.duration);
                timeoutsRef.current.set(id, timeout);
            }

            return id;
        },
        [generateId, defaultDuration, defaultPosition, maxToasts, removeToast]
    );

    // Update toast
    const updateToast = useCallback((id: string, updates: Partial<Omit<Toast, 'id' | 'createdAt'>>) => {
        setToasts((prev) =>
            prev.map((toast) => {
                if (toast.id === id) {
                    // If duration is updated, reset the timeout
                    if (updates.duration !== undefined && toast.duration !== updates.duration) {
                        if (timeoutsRef.current.has(id)) {
                            clearTimeout(timeoutsRef.current.get(id));
                            timeoutsRef.current.delete(id);
                        }
                        if (updates.duration > 0 && toast.variant !== 'loading') {
                            const timeout = setTimeout(() => {
                                removeToast(id);
                            }, updates.duration);
                            timeoutsRef.current.set(id, timeout);
                        }
                    }
                    return { ...toast, ...updates };
                }
                return toast;
            })
        );
    }, [removeToast]);

    // Convenience methods
    const addSuccess = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'success', ...options });
        },
        [addToast]
    );

    const addError = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'error', ...options });
        },
        [addToast]
    );

    const addWarning = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'warning', ...options });
        },
        [addToast]
    );

    const addInfo = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'info', ...options });
        },
        [addToast]
    );

    const addLoading = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'loading', duration: 0, ...options });
        },
        [addToast]
    );

    const addPremium = useCallback(
        (message: string, options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'message' | 'variant'>>) => {
            return addToast({ message, variant: 'premium', ...options });
        },
        [addToast]
    );

    // Clear all toasts
    const clearAll = useCallback(() => {
        // Clear all timeouts
        timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
        timeoutsRef.current.clear();
        setToasts([]);
    }, []);

    const clearSuccess = useCallback(() => {
        setToasts((prev) => {
            const remaining = prev.filter((t) => t.variant !== 'success');
            // Clear timeouts for removed toasts
            prev.forEach((t) => {
                if (t.variant === 'success' && timeoutsRef.current.has(t.id)) {
                    clearTimeout(timeoutsRef.current.get(t.id));
                    timeoutsRef.current.delete(t.id);
                }
            });
            return remaining;
        });
    }, []);

    const clearError = useCallback(() => {
        setToasts((prev) => {
            const remaining = prev.filter((t) => t.variant !== 'error');
            prev.forEach((t) => {
                if (t.variant === 'error' && timeoutsRef.current.has(t.id)) {
                    clearTimeout(timeoutsRef.current.get(t.id));
                    timeoutsRef.current.delete(t.id);
                }
            });
            return remaining;
        });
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

        toasts.forEach((toast) => {
            const position = toast.position || defaultPosition;
            if (groups[position]) {
                groups[position].push(toast);
            }
        });

        return groups;
    }, [toasts, defaultPosition]);

    const toastGroups = getToastsByPosition();

    // Cleanup timeouts on unmount
    useEffect(() => {
        return () => {
            timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
            timeoutsRef.current.clear();
        };
    }, []);

    // Render individual toast card
    const renderToast = (toast: Toast) => {
        const isDismissible = toast.dismissible !== false;
        const icon = toast.icon || getToastIcon(toast.variant);

        return (
            <div
                key={toast.id}
                className={cn(
                    'relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl border',
                    'transition-all duration-300 ease-out',
                    'animate-in fade-in-0 zoom-in-95 slide-in-from-top-3 duration-300',
                    'w-full max-w-sm sm:max-w-md',
                    getToastStyles(toast.variant),
                    closeOnClick && 'cursor-pointer hover:scale-[1.02]',
                    'hover:shadow-2xl hover:border-white/40 dark:hover:border-white/20'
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
                {/* Specular glass reflection overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />

                {/* Icon */}
                <div className="flex-shrink-0 pt-0.5 relative z-10">{icon}</div>

                {/* Content */}
                <div className="flex-1 min-w-0 relative z-10 space-y-1">
                    {toast.title && (
                        <div className="font-semibold text-sm text-foreground leading-snug">
                            {toast.title}
                        </div>
                    )}
                    <div className="text-xs sm:text-sm text-muted-foreground/90 font-medium leading-relaxed break-words">
                        {toast.message}
                    </div>

                    {toast.action && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                toast.action?.onClick();
                            }}
                            className={cn(
                                'mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold',
                                'bg-white/10 dark:bg-white/5 border border-white/20 hover:bg-white/20',
                                'text-foreground transition-all duration-150'
                            )}
                        >
                            {toast.action.label}
                        </button>
                    )}
                </div>

                {/* Close button */}
                {isDismissible && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            removeToast(toast.id);
                        }}
                        className={cn(
                            'flex-shrink-0 relative z-10 p-1 rounded-lg text-muted-foreground/70',
                            'hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5',
                            'transition-colors duration-150'
                        )}
                        aria-label="Dismiss toast"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}

                {/* Animated Progress Bar */}
                {toast.duration && toast.duration > 0 && toast.variant !== 'loading' && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 overflow-hidden">
                        <div
                            className={cn('h-full transition-all ease-linear', getProgressBarStyles(toast.variant))}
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

    const contextValue: ToastContextType = {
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
        <ToastContext.Provider value={contextValue}>
            {children}

            {/* Toast containers per position */}
            {Object.entries(toastGroups).map(([position, positionToasts]) => {
                if (positionToasts.length === 0) return null;

                return (
                    <div
                        key={position}
                        className={cn(
                            'fixed z-50 flex flex-col gap-2.5 pointer-events-none p-2 sm:p-0',
                            getPositionStyles(position as ToastPosition)
                        )}
                    >
                        {positionToasts.map((toast) => (
                            <div key={toast.id} className="pointer-events-auto w-full">
                                {renderToast(toast)}
                            </div>
                        ))}
                    </div>
                );
            })}

            {/* Progress bar animation keyframe */}
            <style jsx global>{`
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

// =============================================
// 5. HOOKS
// =============================================

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

// =============================================
// 6. EXPORTS
// =============================================

export default ToastProvider;