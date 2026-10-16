'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

// =============================================
// 1. CONTEXT
// =============================================

interface DialogContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  closeOnOutsideClick: boolean;
  closeOnEscape: boolean;
  dialogId: string;
}

const DialogContext = createContext<DialogContextType | undefined>(
  undefined
);

const useDialog = () => {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error(
      'Dialog components must be used within a Dialog provider'
    );
  }

  return context;
};

// =============================================
// 2. ROOT COMPONENT
// =============================================

export interface DialogProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
}

export const Dialog = ({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  closeOnOutsideClick = true,
  closeOnEscape = true,
}: DialogProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] =
    useState(defaultOpen);

  const isControlled = controlledOpen !== undefined;

  const isOpen = isControlled
    ? controlledOpen
    : uncontrolledOpen;

  const dialogId = useId();

  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  // Handle Escape only while the dialog is open.
  useEffect(() => {
    if (!isOpen || !closeOnEscape) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [isOpen, closeOnEscape, setIsOpen]);

  // Lock body scrolling without overwriting the previous value.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <DialogContext.Provider
      value={{
        isOpen,
        setIsOpen,
        closeOnOutsideClick,
        closeOnEscape,
        dialogId,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
};

// =============================================
// 3. TRIGGER
// =============================================

export interface DialogTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
}

export const DialogTrigger = ({
  children,
  asChild = false,
  className,
}: DialogTriggerProps) => {
  const { setIsOpen } = useDialog();

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<any>;

    return React.cloneElement(child, {
      className: cn(child.props.className, className),

      onClick: (event: React.MouseEvent) => {
        child.props.onClick?.(event);

        if (!event.defaultPrevented) {
          setIsOpen(true);
        }
      },
    });
  }

  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center',
        className
      )}
      onClick={() => setIsOpen(true)}
    >
      {children}
    </button>
  );
};

// =============================================
// 4. PORTAL
// =============================================

export interface DialogPortalProps {
  children: React.ReactNode;
}

export const DialogPortal = ({
  children,
}: DialogPortalProps) => {
  const { isOpen } = useDialog();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (
    !mounted ||
    !isOpen ||
    typeof document === 'undefined'
  ) {
    return null;
  }

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50',
        'flex items-center justify-center',
        'overflow-y-auto overscroll-contain',
        'p-4 sm:p-6'
      )}
      data-dialog-portal
    >
      {children}
    </div>,
    document.body
  );
};

// =============================================
// 5. OVERLAY
// =============================================

export interface DialogOverlayProps
  extends React.HTMLAttributes<HTMLDivElement> {
  blur?: boolean;
}

export const DialogOverlay = ({
  className,
  blur = true,
  onClick,
  ...props
}: DialogOverlayProps) => {
  const { setIsOpen, closeOnOutsideClick } = useDialog();

  const handleClick = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    onClick?.(event);

    if (
      !event.defaultPrevented &&
      closeOnOutsideClick &&
      event.target === event.currentTarget
    ) {
      setIsOpen(false);
    }
  };

  return (
    <div
      {...props}
      className={cn(
        'fixed inset-0 z-0',
        'transition-all duration-300',
        blur
          ? 'bg-black/60 backdrop-blur-md'
          : 'bg-black/60',
        'animate-in fade-in-0 duration-200',
        className
      )}
      onClick={handleClick}
      aria-hidden="true"
      data-dialog-overlay
    />
  );
};

// =============================================
// 6. CONTENT
// =============================================

export interface DialogContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'default' | 'lg' | 'xl' | 'full';
  showClose?: boolean;
  onClose?: () => void;
  glow?: boolean;
}

export const DialogContent = ({
  children,
  className,
  size = 'default',
  showClose = true,
  onClose,
  glow = true,
  onKeyDown,
  ...props
}: DialogContentProps) => {
  const { setIsOpen, dialogId } = useDialog();

  const contentRef = useRef<HTMLDivElement>(null);

  const sizeStyles = {
    sm: 'max-w-sm',
    default: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    full: 'max-w-4xl',
  };

  const handleClose = () => {
    onClose?.();
    setIsOpen(false);
  };

  // Focus the dialog when it opens and restore focus on close.
  useEffect(() => {
    const content = contentRef.current;

    if (!content) {
      return;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusableSelector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');

    const getFocusableElements = () =>
      Array.from(
        content.querySelectorAll<HTMLElement>(
          focusableSelector
        )
      ).filter(
        (element) =>
          element.getAttribute('aria-hidden') !== 'true' &&
          element.offsetParent !== null
      );

    const focusableElements = getFocusableElements();

    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    } else {
      content.focus();
    }

    // Keep keyboard focus inside the open dialog.
    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }

      const elements = getFocusableElements();

      if (elements.length === 0) {
        event.preventDefault();
        content.focus();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          document.activeElement === content)
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleTab);

    return () => {
      document.removeEventListener('keydown', handleTab);

      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  return (
    <div
      {...props}
      ref={contentRef}
      id={`${dialogId}-content`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${dialogId}-title`}
      aria-describedby={`${dialogId}-description`}
      tabIndex={-1}
      onKeyDown={(event) => {
        onKeyDown?.(event);
      }}
      className={cn(
        'relative z-10 w-full overflow-hidden',
        'bg-card/50 backdrop-blur-2xl',
        'border border-white/15 dark:border-white/10',
        'rounded-3xl shadow-2xl shadow-black/30',
        'animate-in zoom-in-95 fade-in-0 duration-200 ease-out',
        'outline-none',
        sizeStyles[size],
        className
      )}
    >
      {/* Ambient background glow accents */}
      {glow && (
        <>
          <div
            className={cn(
              'absolute -top-24 -right-24',
              'w-48 h-48 bg-primary/20',
              'rounded-full blur-3xl',
              'pointer-events-none -z-10'
            )}
            aria-hidden="true"
          />

          <div
            className={cn(
              'absolute -bottom-24 -left-24',
              'w-48 h-48 bg-blue-500/15',
              'rounded-full blur-3xl',
              'pointer-events-none -z-10'
            )}
            aria-hidden="true"
          />
        </>
      )}

      {showClose && (
        <button
          type="button"
          className={cn(
            'absolute right-4 top-4 z-20',
            'p-2 rounded-full',
            'bg-white/5 border border-white/10',
            'text-muted-foreground hover:text-foreground',
            'hover:bg-white/10 hover:border-white/20',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2',
            'focus:ring-primary/50'
          )}
          onClick={handleClose}
          aria-label="Close dialog"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {children}
    </div>
  );
};

// =============================================
// 7. HEADER
// =============================================

export interface DialogHeaderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  divider?: boolean;
}

export const DialogHeader = ({
  className,
  children,
  divider = false,
  ...props
}: DialogHeaderProps) => {
  return (
    <div
      {...props}
      className={cn(
        'flex flex-col space-y-1.5 p-6 sm:p-7',
        divider &&
          'border-b border-white/10 dark:border-white/5',
        className
      )}
    >
      {children}
    </div>
  );
};

// =============================================
// 8. TITLE
// =============================================

export interface DialogTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  gradient?: boolean;
}

export const DialogTitle = ({
  className,
  children,
  as: Component = 'h2',
  gradient = false,
  ...props
}: DialogTitleProps) => {
  const { dialogId } = useDialog();

  return (
    <Component
      {...props}
      id={`${dialogId}-title`}
      className={cn(
        'font-bold tracking-tight text-foreground pr-8',
        gradient &&
          'bg-gradient-to-r from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent',
        Component === 'h1' && 'text-2xl sm:text-3xl',
        Component === 'h2' && 'text-xl sm:text-2xl',
        Component === 'h3' && 'text-lg sm:text-xl',
        Component === 'h4' && 'text-base sm:text-lg',
        Component === 'h5' && 'text-sm sm:text-base',
        Component === 'h6' && 'text-xs sm:text-sm',
        className
      )}
    >
      {children}
    </Component>
  );
};

// =============================================
// 9. DESCRIPTION
// =============================================

export const DialogDescription = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => {
  const { dialogId } = useDialog();

  return (
    <p
      {...props}
      id={`${dialogId}-description`}
      className={cn(
        'text-xs sm:text-sm',
        'text-muted-foreground leading-relaxed',
        className
      )}
    >
      {children}
    </p>
  );
};

// =============================================
// 10. CONTENT BODY
// =============================================

export const DialogBody = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      {...props}
      className={cn(
        'p-6 sm:p-7 pt-0 text-sm',
        className
      )}
    >
      {children}
    </div>
  );
};

// =============================================
// 11. FOOTER
// =============================================

export interface DialogFooterProps
  extends React.HTMLAttributes<HTMLDivElement> {
  divider?: boolean;
  align?: 'left' | 'center' | 'right' | 'between';
}

export const DialogFooter = ({
  className,
  children,
  divider = false,
  align = 'right',
  ...props
}: DialogFooterProps) => {
  const alignStyles = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div
      {...props}
      className={cn(
        'flex flex-wrap items-center gap-3',
        'p-6 sm:p-7 pt-0',
        divider &&
          'border-t border-white/10 dark:border-white/5 pt-5 sm:pt-6',
        alignStyles[align],
        className
      )}
    >
      {children}
    </div>
  );
};

// =============================================
// 12. CONFIRMATION DIALOG
// =============================================

export interface ConfirmDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'default' | 'destructive' | 'premium';
  icon?: 'warning' | 'success' | 'info';
  onConfirm: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  children?: React.ReactNode;
}

export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'destructive',
  icon = 'warning',
  onConfirm,
  onCancel,
  isLoading = false,
  children,
}: ConfirmDialogProps) => {
  const iconMap = {
    warning: {
      component: AlertTriangle,
      style:
        'bg-amber-500/10 text-amber-500 border-amber-500/20',
    },
    success: {
      component: CheckCircle2,
      style:
        'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    },
    info: {
      component: Info,
      style:
        'bg-blue-500/10 text-blue-500 border-blue-500/20',
    },
  };

  const SelectedIcon = iconMap[icon].component;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      {children && (
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
      )}

      <DialogPortal>
        <DialogOverlay />

        <DialogContent size="sm">
          <DialogHeader>
            <div className="flex items-center gap-3.5 mb-1">
              <div
                className={cn(
                  'p-2.5 rounded-2xl border',
                  'backdrop-blur-md shrink-0',
                  iconMap[icon].style
                )}
              >
                <SelectedIcon className="h-5 w-5" />
              </div>

              <DialogTitle>
                {title}
              </DialogTitle>
            </div>

            <DialogDescription>
              {description}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onCancel?.();
                // Dialog handles state and notifies onOpenChange.
                // For controlled dialogs, the parent must update open.
                // This callback remains consistent with controlled usage.
                onOpenChange?.(false);
              }}
              disabled={isLoading}
              className={cn(
                'rounded-xl border-white/10',
                'backdrop-blur-md hover:bg-white/10'
              )}
            >
              {cancelLabel}
            </Button>

            <Button
              type="button"
              variant={confirmVariant as any}
              onClick={onConfirm}
              disabled={isLoading}
              className={cn(
                'rounded-xl shadow-lg transition-all',
                confirmVariant === 'destructive' &&
                  'bg-destructive hover:bg-destructive/90 shadow-destructive/20',
                confirmVariant === 'premium' &&
                  'bg-primary hover:bg-primary/90 shadow-primary/20'
              )}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'w-4 h-4 border-2',
                      'border-white/30 border-t-white',
                      'rounded-full animate-spin'
                    )}
                    aria-hidden="true"
                  />
                  Processing...
                </div>
              ) : (
                confirmLabel
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};

// =============================================
// 13. EXPORTS
// =============================================

export default Dialog;
