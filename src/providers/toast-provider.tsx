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
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_16px_rgba(16,185,129,0.25)]">
                <CheckCircle2 className="h-4 w-4" />
            </div>
        ),
        error: (
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 shadow-[0_0_16px_rgba(244,63,94,0.25)]">
                <AlertCircle className="h-4 w-4" />
            </div>
        ),
        warning: (
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-[0_0_16px_rgba(245,158,11,0.25)]">
                <AlertTriangle className="h-4 w-4" />
            </div>
        ),
        info: (
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 shadow-[0_0_16px_rgba(14,165,233,0.25)]">
                <Info className="h-4 w-4" />
            </div>
        ),
        loading: (
            <div className="p-2 rounded-xl bg-primary/15 text-primary border border-primary/30 shadow-[0_0_16px_rgba(var(--primary-rgb),0.25)]">
                <Loader2 className="h-4 w-4 animate-spin" />
            </div>
        ),
        premium: (
            <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-500/25 via-purple-500/25 to-pink-500/25 text-amber-300 border border-amber-400/40 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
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
            'bg-card/85 dark:bg-slate-900/90 backdrop-blur-2xl',
            'shadow-2xl shadow-emerald-950/15 dark:shadow-emerald-950/40'
        ),
        error: cn(
            'border-rose-500/30 dark:border-rose-500/20',
            'bg-card/85 dark:bg-slate-900/90 backdrop-blur-2xl',
            'shadow-2xl shadow-rose-950/15 dark:shadow-rose-950/40'
        ),
        warning: cn(
            'border-amber-500/30 dark:border-amber-500/20',
            'bg-card/85 dark:bg-slate-900/90 backdrop-blur-2xl',
            'shadow-2xl shadow-amber-950/15 dark:shadow-amber-950/40'
        ),
        info: cn(
            'border-sky-500/30 dark:border-sky-500/20',
            'bg-card/85 dark:bg-slate-900/90 backdrop-blur-2xl',
            'shadow-2xl shadow-sky-950/15 dark:shadow-sky-950/40'
        ),
        loading: cn(
            'border-white/20 dark:border-white/10',
            'bg-card/85 dark:bg-slate-900/90 backdrop-blur-2xl',
            'shadow-2xl shadow-black/25'
        ),
        premium: cn(
            'border-amber-400/40 dark:border-amber-300/30',
            'bg-gradient-to-br from-card/90 via-card/75 to-amber-500/10 dark:from-slate-900/95 dark:via-slate-900/80 dark:to-amber-500/15',
            'backdrop-blur-2xl shadow-2xl shadow-amber-500/15'
        ),
    };
    return styles[variant] || styles.info;
};

const getProgressBarStyles = (variant: ToastVariant) => {
    const styles = {
        success: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]',
        error: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.6)]',
        warning: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]',
        info: 'bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.6)]',
        loading: 'bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.6)]',
        premium: 'bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 shadow-[0_0_12px_rgba(251,191,36,0.7)]',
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
// 4. INDIVIDUAL TOAST CARD COMPONENT
// =============================================

interface ToastCardProps {
    toast: Toast;
    closeOnClick: boolean;
    pauseOnHover: boolean;
    onRemove: (id: string) => void;
}

const ToastCard = React.memo(({ toast, closeOnClick, pauseOnHover, onRemove }: ToastCardProps) => {
    const [paused, setPaused] = useState(false);
    const isDismissible = toast.dismissible !== false;
    const icon = toast.icon || getToastIcon(toast.variant);
    const isError = toast.variant === 'error';

    return (
        <div
            className={cn(
                'relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl border',
                'transition-all duration-300 ease-out',
                'animate-in fade-in-0 zoom-in-95 slide-in-from-top-3 duration-300',
                'w-full max-w-sm sm:max-w-md',
                getToastStyles(toast.variant),
                closeOnClick && 'cursor-pointer hover:scale-[1.01]',
                'hover:shadow-2xl hover:border-white/50 dark:hover:border-white/25'
            )}
            onClick={() => {
                if (closeOnClick) {
                    onRemove(toast.id);
                }
                if (toast.action) {
                    toast.action.onClick();
                }
            }}
            onMouseEnter={() => pauseOnHover && setPaused(true)}
            onMouseLeave={() => pauseOnHover && setPaused(false)}
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
        >
            {/* Glass reflection gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/12 via-transparent to-transparent pointer-events-none" />

            {/* Icon */}
            <div className="flex-shrink-0 pt-0.5 relative z-10">{icon}</div>

            {/* Content */}
            <div className="flex-1 min-w-0 relative z-10 space-y-1">
                {toast.title && (
                    <div className="font-semibold text-sm text-foreground leading-snug">
                        {toast.title}
                    </div>
                )}
                <div className="text-xs sm:text-sm text-muted-foreground/95 font-medium leading-relaxed break-words">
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
                            'mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold',
                            'bg-white/12 dark:bg-white/8 border border-white/20 hover:bg-white/20',
                            'text-foreground transition-all duration-150 shadow-sm'
                        )}
                    >
                        {toast.action.label}
                    </button>
                )}
            </div>

            {/* Close Button */}
            {isDismissible && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove(toast.id);
                    }}
                    className={cn(
                        'flex-shrink-0 relative z-10 p-1.5 rounded-lg text-muted-foreground/70',
                        'hover:text-foreground hover:bg-white/15 dark:hover:bg-white/10',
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
});

ToastCard.displayName = 'ToastCard';

// =============================================
// 5. PROVIDER COMPONENT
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
    const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

    // Generate unique ID
    const generateId = useCallback(() => {
        return `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }, []);

    // Remove toast
    const removeToast = useCallback((id: string) => {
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

    // Global keyboard listener for Escape key to dismiss latest toast
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && toasts.length > 0) {
                const dismissibleToasts = toasts.filter((t) => t.dismissible !== false);
                if (dismissibleToasts.length > 0) {
                    const latest = dismissibleToasts[dismissibleToasts.length - 1];
                    removeToast(latest.id);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toasts, removeToast]);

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
                    const oldest = updated.shift();
                    if (oldest) {
                        timeoutsRef.current.delete(oldest.id);
                    }
                    return updated;
                }
                return updated;
            });

            // Auto dismiss timer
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
        timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
        timeoutsRef.current.clear();
        setToasts([]);
    }, []);

    const clearSuccess = useCallback(() => {
        setToasts((prev) => {
            const remaining = prev.filter((t) => t.variant !== 'success');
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
                            'fixed z-50 flex flex-col gap-2.5 pointer-events-none p-3 sm:p-4',
                            getPositionStyles(position as ToastPosition)
                        )}
                    >
                        {positionToasts.map((toast) => (
                            <div key={toast.id} className="pointer-events-auto w-full">
                                <ToastCard
                                    toast={toast}
                                    closeOnClick={closeOnClick}
                                    pauseOnHover={pauseOnHover}
                                    onRemove={removeToast}
                                />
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
// 6. HOOKS
// =============================================

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

// =============================================
// 7. EXPORTS
// =============================================

export default ToastProvider;