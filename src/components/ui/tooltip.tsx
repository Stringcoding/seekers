'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. CONTEXT
// =============================================

interface TooltipContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  // ✅ FIXED: Use correct ref types
  triggerRef: React.RefObject<HTMLElement | null> | null;
  contentRef: React.RefObject<HTMLDivElement | null> | null;
  delayDuration: number;
  skipDelayDuration: number;
  disableHoverableContent: boolean;
  side: 'top' | 'right' | 'bottom' | 'left';
  align: 'start' | 'center' | 'end';
  sideOffset: number;
  alignOffset: number;
}

const TooltipContext = createContext<TooltipContextType | undefined>(undefined);

const useTooltip = () => {
  const context = useContext(TooltipContext);
  if (!context) {
    throw new Error('Tooltip components must be used within a Tooltip');
  }
  return context;
};

// =============================================
// 2. PROVIDER
// =============================================

export interface TooltipProviderProps {
  children: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
  disableHoverableContent?: boolean;
  [key: string]: any;
}

export const TooltipProvider = ({
  children,
  delayDuration = 200,
  skipDelayDuration = 300,
  disableHoverableContent = false,
}: TooltipProviderProps) => {
  return (
    <TooltipContext.Provider
      value={{
        isOpen: false,
        setIsOpen: () => {},
        triggerRef: null,
        contentRef: null,
        delayDuration,
        skipDelayDuration,
        disableHoverableContent,
        side: 'top',
        align: 'center',
        sideOffset: 8,
        alignOffset: 0,
      }}
    >
      {children}
    </TooltipContext.Provider>
  );
};

// =============================================
// 3. ROOT COMPONENT
// =============================================

export interface TooltipProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  delayDuration?: number;
  skipDelayDuration?: number;
  disableHoverableContent?: boolean;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  [key: string]: any;
}

export const Tooltip = ({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  delayDuration = 200,
  skipDelayDuration = 300,
  disableHoverableContent = false,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
  ...props
}: TooltipProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isHoveringTrigger, setIsHoveringTrigger] = useState(false);
  const [isHoveringContent, setIsHoveringContent] = useState(false);
  const [openDelayTimer, setOpenDelayTimer] = useState<NodeJS.Timeout | null>(null);
  const [closeDelayTimer, setCloseDelayTimer] = useState<NodeJS.Timeout | null>(null);
  const [skipDelay, setSkipDelay] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const setIsOpen = useCallback(
    (open: boolean) => {
      if (isControlled) {
        onOpenChange?.(open);
      } else {
        setUncontrolledOpen(open);
      }
    },
    [isControlled, onOpenChange]
  );

  // Handle open delay
  const handleOpen = useCallback(() => {
    if (skipDelay) {
      setIsOpen(true);
      return;
    }

    if (openDelayTimer) clearTimeout(openDelayTimer);

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, delayDuration);
    setOpenDelayTimer(timer);
  }, [delayDuration, setIsOpen, skipDelay, openDelayTimer]);

  // Handle close delay
  const handleClose = useCallback(() => {
    if (openDelayTimer) {
      clearTimeout(openDelayTimer);
      setOpenDelayTimer(null);
    }

    if (closeDelayTimer) clearTimeout(closeDelayTimer);

    if (disableHoverableContent) {
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      if (!isHoveringTrigger && !isHoveringContent) {
        setIsOpen(false);
      }
    }, 120);
    setCloseDelayTimer(timer);
  }, [disableHoverableContent, setIsOpen, isHoveringTrigger, isHoveringContent, openDelayTimer, closeDelayTimer]);

  // Skip delay on subsequent opens
  useEffect(() => {
    if (isOpen) {
      setSkipDelay(true);
      const timer = setTimeout(() => {
        setSkipDelay(false);
      }, skipDelayDuration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, skipDelayDuration]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (openDelayTimer) clearTimeout(openDelayTimer);
      if (closeDelayTimer) clearTimeout(closeDelayTimer);
    };
  }, [openDelayTimer, closeDelayTimer]);

  // Mouse events for trigger
  const handleTriggerMouseEnter = () => {
    setIsHoveringTrigger(true);
    handleOpen();
  };

  const handleTriggerMouseLeave = () => {
    setIsHoveringTrigger(false);
    if (!disableHoverableContent && isHoveringContent) return;
    handleClose();
  };

  // Mouse events for content
  const handleContentMouseEnter = () => {
    if (disableHoverableContent) return;
    setIsHoveringContent(true);
    if (closeDelayTimer) {
      clearTimeout(closeDelayTimer);
      setCloseDelayTimer(null);
    }
  };

  const handleContentMouseLeave = () => {
    if (disableHoverableContent) return;
    setIsHoveringContent(false);
    if (!isHoveringTrigger) {
      handleClose();
    }
  };

  const childrenArray = React.Children.toArray(children);
  const trigger = childrenArray.find(
    (child) => React.isValidElement(child) && (child.type as any)?.displayName === 'TooltipTrigger'
  );
  const content = childrenArray.find(
    (child) => React.isValidElement(child) && (child.type as any)?.displayName === 'TooltipContent'
  );

  const contextValue = {
    isOpen,
    setIsOpen,
    triggerRef,
    contentRef,
    delayDuration,
    skipDelayDuration,
    disableHoverableContent,
    side,
    align,
    sideOffset,
    alignOffset,
  };

  return (
    <TooltipContext.Provider value={contextValue}>
      <div className="relative inline-flex" {...props}>
        {trigger &&
          React.isValidElement(trigger) &&
          React.cloneElement(trigger as React.ReactElement<any>, {
            ref: triggerRef,
            onMouseEnter: (e: React.MouseEvent) => {
              (trigger as any).props?.onMouseEnter?.(e);
              handleTriggerMouseEnter();
            },
            onMouseLeave: (e: React.MouseEvent) => {
              (trigger as any).props?.onMouseLeave?.(e);
              handleTriggerMouseLeave();
            },
            onFocus: (e: React.FocusEvent) => {
              (trigger as any).props?.onFocus?.(e);
              setIsOpen(true);
            },
            onBlur: (e: React.FocusEvent) => {
              (trigger as any).props?.onBlur?.(e);
              setIsOpen(false);
            },
          })}
        {content &&
          React.isValidElement(content) &&
          React.cloneElement(content as React.ReactElement<any>, {
            ref: contentRef,
            onMouseEnter: (e: React.MouseEvent) => {
              (content as any).props?.onMouseEnter?.(e);
              handleContentMouseEnter();
            },
            onMouseLeave: (e: React.MouseEvent) => {
              (content as any).props?.onMouseLeave?.(e);
              handleContentMouseLeave();
            },
          })}
      </div>
    </TooltipContext.Provider>
  );
};

// =============================================
// 4. TRIGGER
// =============================================

export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean;
  className?: string;
  [key: string]: any;
}

export const TooltipTrigger = ({
  children,
  asChild = false,
  className,
  ...props
}: TooltipTriggerProps) => {
  const { triggerRef } = useTooltip();

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ref: triggerRef,
      className: cn((children as any).props?.className, className),
      ...props,
    });
  }

  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement>}
      className={cn(
        'inline-flex items-center justify-center rounded-xl transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        className
      )}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
};

TooltipTrigger.displayName = 'TooltipTrigger';

// =============================================
// 5. CONTENT
// =============================================

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  avoidCollisions?: boolean;
  showArrow?: boolean;
  [key: string]: any;
}

export const TooltipContent = ({
  className,
  children,
  side: propSide,
  align: propAlign,
  sideOffset: propSideOffset,
  alignOffset: propAlignOffset,
  avoidCollisions = true,
  showArrow = true,
  ...props
}: TooltipContentProps) => {
  const {
    isOpen,
    contentRef,
    triggerRef,
    side: contextSide,
    align: contextAlign,
    sideOffset: contextSideOffset,
    alignOffset: contextAlignOffset,
  } = useTooltip();

  const [position, setPosition] = useState({ top: 0, left: 0 });

  const finalSide = propSide || contextSide;
  const finalAlign = propAlign || contextAlign;
  const finalSideOffset = propSideOffset ?? contextSideOffset;
  const finalAlignOffset = propAlignOffset ?? contextAlignOffset;

  const calculatePosition = useCallback(() => {
    if (!triggerRef?.current || !contentRef?.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    // Vertical positioning
    switch (finalSide) {
      case 'top':
        top = triggerRect.top - contentRect.height - finalSideOffset;
        break;
      case 'bottom':
        top = triggerRect.bottom + finalSideOffset;
        break;
      case 'left':
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.left - contentRect.width - finalSideOffset;
        break;
      case 'right':
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.right + finalSideOffset;
        break;
    }

    // Horizontal alignment
    switch (finalAlign) {
      case 'start':
        if (finalSide === 'top' || finalSide === 'bottom') {
          left = triggerRect.left + finalAlignOffset;
        } else {
          top = triggerRect.top + finalAlignOffset;
        }
        break;
      case 'center':
        if (finalSide === 'top' || finalSide === 'bottom') {
          left = triggerRect.left + (triggerRect.width - contentRect.width) / 2 + finalAlignOffset;
        } else {
          top = triggerRect.top + (triggerRect.height - contentRect.height) / 2 + finalAlignOffset;
        }
        break;
      case 'end':
        if (finalSide === 'top' || finalSide === 'bottom') {
          left = triggerRect.right - contentRect.width + finalAlignOffset;
        } else {
          top = triggerRect.bottom - contentRect.height + finalAlignOffset;
        }
        break;
    }

    // Viewport Collision Avoidance
    if (avoidCollisions) {
      const padding = 12;
      if (left < padding) left = padding;
      if (left + contentRect.width > window.innerWidth - padding) {
        left = window.innerWidth - contentRect.width - padding;
      }
      if (top < padding) top = padding;
      if (top + contentRect.height > window.innerHeight - padding) {
        top = window.innerHeight - contentRect.height - padding;
      }
    }

    setPosition({ top, left });
  }, [triggerRef, contentRef, finalSide, finalAlign, finalSideOffset, finalAlignOffset, avoidCollisions]);

  useEffect(() => {
    if (isOpen) {
      calculatePosition();
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition, true);
      return () => {
        window.removeEventListener('resize', calculatePosition);
        window.removeEventListener('scroll', calculatePosition, true);
      };
    }
  }, [isOpen, calculatePosition]);

  if (!isOpen) return null;

  // Glass Arrow Component
  const renderArrow = () => {
    if (!showArrow) return null;

    const arrowStyles: Record<string, string> = {
      top: '-bottom-1.5 left-1/2 -translate-x-1/2 border-b border-r',
      bottom: '-top-1.5 left-1/2 -translate-x-1/2 border-t border-l',
      left: '-right-1.5 top-1/2 -translate-y-1/2 border-t border-r',
      right: '-left-1.5 top-1/2 -translate-y-1/2 border-b border-l',
    };

    return (
      <div
        className={cn(
          'absolute w-2.5 h-2.5 rotate-45',
          'bg-card/90 dark:bg-black/80 backdrop-blur-2xl',
          'border-white/20 dark:border-white/10',
          arrowStyles[finalSide]
        )}
      />
    );
  };

  return (
    <div
      ref={contentRef}
      className={cn(
        'fixed z-50 overflow-hidden',
        'px-3.5 py-2 rounded-xl text-xs font-medium',
        'bg-card/80 dark:bg-black/70 text-foreground',
        'backdrop-blur-2xl border border-white/25 dark:border-white/10',
        'shadow-xl shadow-black/10 dark:shadow-black/40',
        'animate-in fade-in-0 zoom-in-95 duration-150 ease-out',
        'pointer-events-auto select-none',
        className
      )}
      style={{
        top: position.top,
        left: position.left,
      }}
      role="tooltip"
      {...props}
    >
      {/* Specular light sheen */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex items-center gap-1.5">{children}</div>
      {renderArrow()}
    </div>
  );
};

TooltipContent.displayName = 'TooltipContent';

// =============================================
// 6. SIMPLE TOOLTIP CONVENIENCE
// =============================================

export interface SimpleTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  delayDuration?: number;
  className?: string;
  contentClassName?: string;
  [key: string]: any;
}

export const SimpleTooltip = ({
  children,
  content,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
  delayDuration = 200,
  className,
  contentClassName,
  ...props
}: SimpleTooltipProps) => {
  return (
    <Tooltip
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      delayDuration={delayDuration}
      {...props}
    >
      <TooltipTrigger asChild className={className}>
        {children}
      </TooltipTrigger>
      <TooltipContent className={contentClassName}>{content}</TooltipContent>
    </Tooltip>
  );
};

// =============================================
// 7. EXPORTS
// =============================================

export default Tooltip;
