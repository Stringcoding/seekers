'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. TYPES AND CONTEXT
// =============================================

type TooltipSide = 'top' | 'right' | 'bottom' | 'left';
type TooltipAlign = 'start' | 'center' | 'end';

interface TooltipProviderContextType {
  delayDuration: number;
  skipDelayDuration: number;
  disableHoverableContent: boolean;
  isOpenDelayed: boolean;
  setIsOpenDelayed: (value: boolean) => void;
  skipDelayTimerRef: React.MutableRefObject<ReturnType<
    typeof setTimeout
  > | null>;
}

interface TooltipContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  contentId: string;
  triggerId: string;
  delayDuration: number;
  disableHoverableContent: boolean;
  side: TooltipSide;
  align: TooltipAlign;
  sideOffset: number;
  alignOffset: number;
  openTimerRef: React.MutableRefObject<ReturnType<
    typeof setTimeout
  > | null>;
  closeTimerRef: React.MutableRefObject<ReturnType<
    typeof setTimeout
  > | null>;
}

const TooltipProviderContext =
  createContext<TooltipProviderContextType | null>(null);

const TooltipContext = createContext<TooltipContextType | null>(null);

const useTooltipProvider = (): TooltipProviderContextType => {
  const context = useContext(TooltipProviderContext);

  if (!context) {
    return {
      delayDuration: 200,
      skipDelayDuration: 300,
      disableHoverableContent: false,
      isOpenDelayed: false,
      setIsOpenDelayed: () => {},
      skipDelayTimerRef: { current: null },
    };
  }

  return context;
};

const useTooltip = (): TooltipContextType => {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error(
      'TooltipTrigger and TooltipContent must be used within Tooltip.'
    );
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
}

export const TooltipProvider = ({
  children,
  delayDuration = 200,
  skipDelayDuration = 300,
  disableHoverableContent = false,
}: TooltipProviderProps) => {
  const [isOpenDelayed, setIsOpenDelayed] = useState(false);

  const skipDelayTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (skipDelayTimerRef.current) {
        clearTimeout(skipDelayTimerRef.current);
      }
    };
  }, []);

  const contextValue = useMemo<TooltipProviderContextType>(
    () => ({
      delayDuration,
      skipDelayDuration,
      disableHoverableContent,
      isOpenDelayed,
      setIsOpenDelayed,
      skipDelayTimerRef,
    }),
    [
      delayDuration,
      skipDelayDuration,
      disableHoverableContent,
      isOpenDelayed,
    ]
  );

  return (
    <TooltipProviderContext.Provider value={contextValue}>
      {children}
    </TooltipProviderContext.Provider>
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
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  alignOffset?: number;
}

export const Tooltip = ({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  delayDuration,
  disableHoverableContent,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
}: TooltipProps) => {
  const generatedId = useId();
  const provider = useTooltipProvider();

  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const openTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] =
    useState(defaultOpen);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const effectiveDelayDuration =
    delayDuration ?? provider.delayDuration;

  const effectiveDisableHoverableContent =
    disableHoverableContent ??
    provider.disableHoverableContent;

  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpen = useCallback(() => {
    clearCloseTimer();

    if (isOpen) {
      return;
    }

    clearOpenTimer();

    if (provider.isOpenDelayed) {
      setIsOpen(true);
      return;
    }

    openTimerRef.current = setTimeout(() => {
      openTimerRef.current = null;
      setIsOpen(true);
    }, Math.max(0, effectiveDelayDuration));
  }, [
    clearCloseTimer,
    clearOpenTimer,
    effectiveDelayDuration,
    isOpen,
    provider.isOpenDelayed,
    setIsOpen,
  ]);

  const handleClose = useCallback(() => {
    clearOpenTimer();
    clearCloseTimer();

    if (effectiveDisableHoverableContent) {
      setIsOpen(false);
      return;
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;

      const trigger = triggerRef.current;
      const content = contentRef.current;
      const activeElement = document.activeElement;

      const focusInsideTrigger =
        !!trigger && trigger.contains(activeElement);

      const focusInsideContent =
        !!content && content.contains(activeElement);

      if (
        !focusInsideTrigger &&
        !focusInsideContent
      ) {
        setIsOpen(false);
      }
    }, 100);
  }, [
    clearCloseTimer,
    clearOpenTimer,
    effectiveDisableHoverableContent,
    setIsOpen,
  ]);

  // Share a short skip-delay window between tooltips.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    provider.setIsOpenDelayed(true);

    if (provider.skipDelayTimerRef.current) {
      clearTimeout(provider.skipDelayTimerRef.current);
    }

    provider.skipDelayTimerRef.current = setTimeout(() => {
      provider.setIsOpenDelayed(false);
      provider.skipDelayTimerRef.current = null;
    }, Math.max(0, provider.skipDelayDuration));

    return () => {
      if (provider.skipDelayTimerRef.current) {
        clearTimeout(provider.skipDelayTimerRef.current);
        provider.skipDelayTimerRef.current = null;
      }
    };
  }, [
    isOpen,
    provider.setIsOpenDelayed,
    provider.skipDelayDuration,
    provider.skipDelayTimerRef,
  ]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  // Clean up timers on unmount.
  useEffect(() => {
    return () => {
      clearOpenTimer();
      clearCloseTimer();
    };
  }, [clearOpenTimer, clearCloseTimer]);

  const contextValue = useMemo<TooltipContextType>(
    () => ({
      isOpen,
      setIsOpen,
      triggerRef,
      contentRef,
      contentId: `${generatedId}-tooltip`,
      triggerId: `${generatedId}-trigger`,
      delayDuration: effectiveDelayDuration,
      disableHoverableContent:
        effectiveDisableHoverableContent,
      side,
      align,
      sideOffset,
      alignOffset,
      openTimerRef,
      closeTimerRef,
    }),
    [
      isOpen,
      setIsOpen,
      generatedId,
      effectiveDelayDuration,
      effectiveDisableHoverableContent,
      side,
      align,
      sideOffset,
      alignOffset,
    ]
  );

  return (
    <TooltipContext.Provider value={contextValue}>
      {children}
    </TooltipContext.Provider>
  );
};

// =============================================
// 4. TRIGGER
// =============================================

export interface TooltipTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const TooltipTrigger = ({
  children,
  asChild = false,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  type = 'button',
  ...props
}: TooltipTriggerProps) => {
  const {
    isOpen,
    setIsOpen,
    triggerRef,
    triggerId,
    contentId,
    delayDuration,
    disableHoverableContent,
    openTimerRef,
    closeTimerRef,
  } = useTooltip();

  const [touchOpen, setTouchOpen] = useState(false);

  const handleOpen = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    openTimerRef.current = setTimeout(() => {
      openTimerRef.current = null;
      setIsOpen(true);
    }, Math.max(0, delayDuration));
  }, [
    closeTimerRef,
    delayDuration,
    openTimerRef,
    setIsOpen,
  ]);

  const handleMouseLeave = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    if (disableHoverableContent) {
      setIsOpen(false);
      return;
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;

      const content = document.getElementById(contentId);
      const pointerIsInsideContent =
        !!content?.matches(':hover');

      if (!pointerIsInsideContent) {
        setIsOpen(false);
      }
    }, 100);
  }, [
    closeTimerRef,
    contentId,
    disableHoverableContent,
    openTimerRef,
    setIsOpen,
  ]);

  const handleTriggerClick = (
  event: React.MouseEvent<HTMLButtonElement>
) => {
  onClick?.(event);

  if (event.defaultPrevented) {
    return;
  }

  // Touch interactions are handled separately through pointer events.
};
    // Touch devices have no hover, so allow the tooltip to be
    // revealed by tapping and dismissed by tapping again.
    if (event.nativeEvent.pointerType === 'touch') {
      const nextOpen = !touchOpen;
      setTouchOpen(nextOpen);
      setIsOpen(nextOpen);
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      setTouchOpen(false);
    }
  };

  const triggerProps: React.ButtonHTMLAttributes<HTMLButtonElement> = {
    ...props,
    type,
    id: triggerId,
    className: cn(
      'inline-flex items-center justify-center rounded-xl',
      'transition-all duration-200',
      'focus-visible:outline-none',
      'focus-visible:ring-2 focus-visible:ring-primary/40',
      className
    ),
    'aria-describedby': isOpen ? contentId : undefined,
    onMouseEnter: (event) => {
      onMouseEnter?.(event);
      handleOpen();
    },
    onMouseLeave: (event) => {
      onMouseLeave?.(event);
      handleMouseLeave();
    },
    onFocus: (event) => {
      onFocus?.(event);
      setIsOpen(true);
    },
    onBlur: (event) => {
      onBlur?.(event);

      if (!disableHoverableContent) {
        handleMouseLeave();
      } else {
        setIsOpen(false);
      }
    },
    onClick: handleTriggerClick,
    onKeyDown: handleKeyDown,
  };

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<
      React.HTMLAttributes<HTMLElement> & {
        ref?: React.Ref<HTMLElement>;
      }
    >;

    const childProps = child.props;

    const mergedProps = {
      ...triggerProps,
      ...childProps,
      className: cn(
        triggerProps.className,
        childProps.className
      ),
      id: triggerId,
      'aria-describedby': isOpen ? contentId : undefined,
      onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
        childProps.onMouseEnter?.(event);
        triggerProps.onMouseEnter?.(
          event as React.MouseEvent<HTMLButtonElement>
        );
      },
      onMouseLeave: (event: React.MouseEvent<HTMLElement>) => {
        childProps.onMouseLeave?.(event);
        triggerProps.onMouseLeave?.(
          event as React.MouseEvent<HTMLButtonElement>
        );
      },
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        childProps.onFocus?.(event);
        triggerProps.onFocus?.(
          event as React.FocusEvent<HTMLButtonElement>
        );
      },
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        childProps.onBlur?.(event);
        triggerProps.onBlur?.(
          event as React.FocusEvent<HTMLButtonElement>
        );
      },
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        childProps.onClick?.(event);

        if (!event.defaultPrevented) {
          triggerProps.onClick?.(
            event as React.MouseEvent<HTMLButtonElement>
          );
        }
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        childProps.onKeyDown?.(event);

        if (!event.defaultPrevented) {
          triggerProps.onKeyDown?.(
            event as React.KeyboardEvent<HTMLButtonElement>
          );
        }
      },
    };

    return React.cloneElement(child, {
      ...mergedProps,
      ref: (node: HTMLElement | null) => {
        triggerRef.current = node;

        const originalRef = child.props.ref;

        if (typeof originalRef === 'function') {
          originalRef(node);
        } else if (originalRef && typeof originalRef === 'object') {
          (
            originalRef as React.MutableRefObject<HTMLElement | null>
          ).current = node;
        }
      },
    });
  }

  return (
    <button
      {...triggerProps}
      ref={(node) => {
        triggerRef.current = node;
      }}
    >
      {children}
    </button>
  );
};

TooltipTrigger.displayName = 'TooltipTrigger';

// =============================================
// 5. CONTENT
// =============================================

export interface TooltipContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  alignOffset?: number;
  avoidCollisions?: boolean;
  showArrow?: boolean;
}

interface TooltipPosition {
  top: number;
  left: number;
  side: TooltipSide;
  ready: boolean;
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
  style,
  onMouseEnter,
  onMouseLeave,
  ...props
}: TooltipContentProps) => {
  const {
    isOpen,
    contentRef,
    triggerRef,
    contentId,
    side: contextSide,
    align: contextAlign,
    sideOffset: contextSideOffset,
    alignOffset: contextAlignOffset,
    setIsOpen,
    disableHoverableContent,
    closeTimerRef,
  } = useTooltip();

  const [mounted, setMounted] = useState(false);

  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    side: propSide ?? contextSide,
    ready: false,
  });

  const finalSide = propSide ?? contextSide;
  const finalAlign = propAlign ?? contextAlign;
  const finalSideOffset = propSideOffset ?? contextSideOffset;
  const finalAlignOffset = propAlignOffset ?? contextAlignOffset;

  useEffect(() => {
    setMounted(true);

    return () => setMounted(false);
  }, []);

  const calculatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const content = contentRef.current;

    if (!trigger || !content) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const padding = 8;

    let resolvedSide = finalSide;

    const space = {
      top: triggerRect.top,
      bottom: viewportHeight - triggerRect.bottom,
      left: triggerRect.left,
      right: viewportWidth - triggerRect.right,
    };

    const oppositeSide: Record<TooltipSide, TooltipSide> = {
      top: 'bottom',
      bottom: 'top',
      left: 'right',
      right: 'left',
    };

    if (avoidCollisions) {
      const requiredSpace =
        resolvedSide === 'top' || resolvedSide === 'bottom'
          ? contentRect.height + finalSideOffset
          : contentRect.width + finalSideOffset;

      if (space[resolvedSide] < requiredSpace) {
        const alternative = oppositeSide[resolvedSide];

        if (space[alternative] > space[resolvedSide]) {
          resolvedSide = alternative;
        }
      }
    }

    let top = 0;
    let left = 0;

    switch (resolvedSide) {
      case 'top':
        top =
          triggerRect.top -
          contentRect.height -
          finalSideOffset;
        break;

      case 'bottom':
        top = triggerRect.bottom + finalSideOffset;
        break;

      case 'left':
        left =
          triggerRect.left -
          contentRect.width -
          finalSideOffset;
        break;

      case 'right':
        left = triggerRect.right + finalSideOffset;
        break;
    }

    if (
      resolvedSide === 'top' ||
      resolvedSide === 'bottom'
    ) {
      switch (finalAlign) {
        case 'start':
          left = triggerRect.left + finalAlignOffset;
          break;

        case 'center':
          left =
            triggerRect.left +
            (triggerRect.width - contentRect.width) / 2 +
            finalAlignOffset;
          break;

        case 'end':
          left =
            triggerRect.right -
            contentRect.width +
            finalAlignOffset;
          break;
      }
    } else {
      switch (finalAlign) {
        case 'start':
          top = triggerRect.top + finalAlignOffset;
          break;

        case 'center':
          top =
            triggerRect.top +
            (triggerRect.height - contentRect.height) / 2 +
            finalAlignOffset;
          break;

        case 'end':
          top =
            triggerRect.bottom -
            contentRect.height +
            finalAlignOffset;
          break;
      }
    }

    if (avoidCollisions) {
      left = Math.max(
        padding,
        Math.min(
          left,
          viewportWidth - contentRect.width - padding
        )
      );

      top = Math.max(
        padding,
        Math.min(
          top,
          viewportHeight - contentRect.height - padding
        )
      );
    }

    setPosition({
      top,
      left,
      side: resolvedSide,
      ready: true,
    });
  }, [
    triggerRef,
    contentRef,
    finalSide,
    finalAlign,
    finalSideOffset,
    finalAlignOffset,
    avoidCollisions,
  ]);

  useEffect(() => {
    if (!isOpen || !mounted) {
      setPosition((current) => ({
        ...current,
        ready: false,
      }));

      return;
    }

    let frameId = 0;

    const updatePosition = () => {
      cancelAnimationFrame(frameId);

      frameId = requestAnimationFrame(calculatePosition);
    };

    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updatePosition)
        : null;

    if (triggerRef.current) {
      observer?.observe(triggerRef.current);
    }

    if (contentRef.current) {
      observer?.observe(contentRef.current);
    }

    return () => {
      cancelAnimationFrame(frameId);

      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);

      observer?.disconnect();
    };
  }, [
    isOpen,
    mounted,
    calculatePosition,
    triggerRef,
    contentRef,
  ]);

  if (!isOpen || !mounted) {
    return null;
  }

  const handleContentMouseEnter = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    onMouseEnter?.(event);

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleContentMouseLeave = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    onMouseLeave?.(event);

    if (disableHoverableContent) {
      return;
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;

      const trigger = triggerRef.current;

      if (!trigger?.matches(':hover')) {
        setIsOpen(false);
      }
    }, 100);
  };

  const arrowStyles: Record<TooltipSide, string> = {
    top: '-bottom-1.5 left-1/2 -translate-x-1/2 border-b border-r',
    bottom: '-top-1.5 left-1/2 -translate-x-1/2 border-t border-l',
    left: '-right-1.5 top-1/2 -translate-y-1/2 border-t border-r',
    right: '-left-1.5 top-1/2 -translate-y-1/2 border-b border-l',
  };

  const arrow = showArrow ? (
    <div
      aria-hidden="true"
      className={cn(
        'absolute h-2.5 w-2.5 rotate-45',
        'bg-card/90 dark:bg-black/80 backdrop-blur-2xl',
        'border-white/20 dark:border-white/10',
        arrowStyles[position.side]
      )}
    />
  ) : null;

  return createPortal(
    <div
      {...props}
      ref={(node) => {
        contentRef.current = node;
      }}
      id={contentId}
      role="tooltip"
      className={cn(
        'fixed z-[100] overflow-hidden',
        'px-3.5 py-2 rounded-xl text-xs font-medium',
        'bg-card/80 dark:bg-black/70 text-foreground',
        'backdrop-blur-2xl',
        'border border-white/25 dark:border-white/10',
        'shadow-xl shadow-black/10 dark:shadow-black/40',
        'animate-in fade-in-0 zoom-in-95 duration-150 ease-out',
        'pointer-events-auto select-none',
        className
      )}
      onMouseEnter={handleContentMouseEnter}
      onMouseLeave={handleContentMouseLeave}
      style={{
        ...style,
        top: position.top,
        left: position.left,
        visibility: position.ready ? 'visible' : 'hidden',
      }}
      data-side={position.side}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-transparent"
      />

      <div className="relative z-10 flex items-center gap-1.5">
        {children}
      </div>

      {arrow}
    </div>,
    document.body
  );
};

TooltipContent.displayName = 'TooltipContent';

// =============================================
// 6. SIMPLE TOOLTIP
// =============================================

export interface SimpleTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  alignOffset?: number;
  delayDuration?: number;
  className?: string;
  contentClassName?: string;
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
}: SimpleTooltipProps) => {
  return (
    <Tooltip
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      delayDuration={delayDuration}
    >
      <TooltipTrigger asChild className={className}>
        {children}
      </TooltipTrigger>

      <TooltipContent className={contentClassName}>
        {content}
      </TooltipContent>
    </Tooltip>
  );
};

// =============================================
// 7. EXPORTS
// =============================================

export default Tooltip;
