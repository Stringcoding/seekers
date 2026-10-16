'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

type TooltipContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentId: string;
  delayDuration: number;
  closeDelayDuration: number;
  disabled: boolean;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
};

const TooltipContext =
  React.createContext<TooltipContextValue | null>(null);

type TooltipProviderProps = {
  children: React.ReactNode;
  delayDuration?: number;
  closeDelayDuration?: number;
};

export function TooltipProvider({
  children,
  delayDuration = 350,
  closeDelayDuration = 100,
}: TooltipProviderProps) {
  return (
    <TooltipProviderContext.Provider
      value={{
        delayDuration: Math.max(0, delayDuration),
        closeDelayDuration: Math.max(0, closeDelayDuration),
      }}
    >
      {children}
    </TooltipProviderContext.Provider>
  );
}

type ProviderSettings = {
  delayDuration: number;
  closeDelayDuration: number;
};

const TooltipProviderContext =
  React.createContext<ProviderSettings>({
    delayDuration: 350,
    closeDelayDuration: 100,
  });

function useTooltipContext() {
  const context = React.useContext(TooltipContext);

  if (!context) {
    throw new Error(
      'TooltipTrigger and TooltipContent must be used inside Tooltip.'
    );
  }

  return context;
}

export type TooltipProps = {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
  closeDelayDuration?: number;
  disabled?: boolean;
};

export function Tooltip({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration,
  closeDelayDuration,
  disabled = false,
}: TooltipProps) {
  const provider = React.useContext(TooltipProviderContext);
  const [uncontrolledOpen, setUncontrolledOpen] =
    React.useState(defaultOpen);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const openTimerRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const closeTimerRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const contentId = React.useId();

  const cancelTimers = React.useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => cancelTimers, [cancelTimers]);

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) {
        return;
      }

      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [disabled, isControlled, onOpenChange]
  );

  const effectiveDelay =
    delayDuration ?? provider.delayDuration;

  const effectiveCloseDelay =
    closeDelayDuration ?? provider.closeDelayDuration;

  const scheduleOpen = React.useCallback(() => {
    if (disabled) {
      return;
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open || openTimerRef.current) {
      return;
    }

    openTimerRef.current = setTimeout(() => {
      openTimerRef.current = null;
      setOpen(true);
    }, effectiveDelay);
  }, [disabled, effectiveDelay, open, setOpen]);

  const scheduleClose = React.useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
    }, effectiveCloseDelay);
  }, [effectiveCloseDelay, setOpen]);

  React.useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open, setOpen]);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelTimers();
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [cancelTimers, open, setOpen]);

  const contextValue = React.useMemo<TooltipContextValue>(
    () => ({
      open,
      setOpen,
      triggerRef,
      contentId,
      delayDuration: effectiveDelay,
      closeDelayDuration: effectiveCloseDelay,
      disabled,
      scheduleOpen,
      scheduleClose,
      cancelTimers,
    }),
    [
      open,
      setOpen,
      contentId,
      effectiveDelay,
      effectiveCloseDelay,
      disabled,
      scheduleOpen,
      scheduleClose,
      cancelTimers,
    ]
  );

  return (
    <TooltipContext.Provider value={contextValue}>
      {children}
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps =
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
  };

export const TooltipTrigger = React.forwardRef<
  HTMLButtonElement,
  TooltipTriggerProps
>(function TooltipTrigger(
  {
    asChild = false,
    children,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onClick,
    onPointerEnter,
    onPointerLeave,
    onKeyDown,
    type,
    ...props
  },
  forwardedRef
) {
  const {
    open,
    setOpen,
    triggerRef,
    contentId,
    disabled,
    scheduleOpen,
    scheduleClose,
    cancelTimers,
  } = useTooltipContext();

  const setTriggerNode = React.useCallback(
    (node: HTMLElement | null) => {
      triggerRef.current = node;

      if (typeof forwardedRef === 'function') {
        forwardedRef(node as HTMLButtonElement | null);
      } else if (forwardedRef) {
        forwardedRef.current = node as HTMLButtonElement | null;
      }
    },
    [forwardedRef, triggerRef]
  );

  const triggerProps = {
    ...props,
    'aria-describedby': open
      ? [props['aria-describedby'], contentId]
          .filter(Boolean)
          .join(' ')
      : props['aria-describedby'],
    onMouseEnter: (
      event: React.MouseEvent<HTMLElement>
    ) => {
      onMouseEnter?.(
        event as React.MouseEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented) {
        scheduleOpen();
      }
    },
    onMouseLeave: (
      event: React.MouseEvent<HTMLElement>
    ) => {
      onMouseLeave?.(
        event as React.MouseEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented) {
        scheduleClose();
      }
    },
    onPointerEnter: (
      event: React.PointerEvent<HTMLElement>
    ) => {
      onPointerEnter?.(
        event as React.PointerEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented && event.pointerType !== 'touch') {
        scheduleOpen();
      }
    },
    onPointerLeave: (
      event: React.PointerEvent<HTMLElement>
    ) => {
      onPointerLeave?.(
        event as React.PointerEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented && event.pointerType !== 'touch') {
        scheduleClose();
      }
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      onFocus?.(
        event as React.FocusEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented) {
        cancelTimers();
        setOpen(true);
      }
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      onBlur?.(
        event as React.FocusEvent<HTMLButtonElement>
      );

      if (!event.defaultPrevented) {
        scheduleClose();
      }
    },
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(
        event as React.MouseEvent<HTMLButtonElement>
      );
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(
        event as React.KeyboardEvent<HTMLButtonElement>
      );

      if (event.defaultPrevented) {
        return;
      }

      if (event.key === 'Escape') {
        cancelTimers();
        setOpen(false);
      }
    },
  };

  if (asChild) {
    if (!React.isValidElement(children)) {
      if (process.env.NODE_ENV !== 'production') {
        console.error(
          'TooltipTrigger with asChild requires one valid React element.'
        );
      }

      return null;
    }

    const child =
      children as React.ReactElement<Record<string, unknown>>;

    const childProps = child.props;

    const mergedProps: Record<string, unknown> = {
      ...triggerProps,
      ...childProps,
    };

    const handlerNames = [
      'onMouseEnter',
      'onMouseLeave',
      'onPointerEnter',
      'onPointerLeave',
      'onFocus',
      'onBlur',
      'onClick',
      'onKeyDown',
    ] as const;

    for (const handlerName of handlerNames) {
      const triggerHandler = triggerProps[handlerName] as
        | ((event: never) => void)
        | undefined;

      const childHandler = childProps[handlerName] as
        | ((event: never) => void)
        | undefined;

      if (triggerHandler && childHandler) {
  mergedProps[handlerName] = (event: {
    defaultPrevented: boolean;
  }) => {
    childHandler(event as never);

    if (!event.defaultPrevented) {
      triggerHandler(event as never);
    }
  };

      } else if (childHandler) {
        mergedProps[handlerName] = childHandler;
      } else if (triggerHandler) {
        mergedProps[handlerName] = triggerHandler;
      }
    }

    const childRef = (
      child as React.ReactElement & {
        ref?: React.Ref<HTMLElement>;
      }
    ).props.ref;

    mergedProps.ref = (node: HTMLElement | null) => {
      setTriggerNode(node);

      if (typeof childRef === 'function') {
        childRef(node);
      } else if (childRef && typeof childRef === 'object') {
        (
          childRef as React.MutableRefObject<HTMLElement | null>
        ).current = node;
      }
    };

    return React.cloneElement(child, mergedProps);
  }

  return (
    <button
      {...(triggerProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={setTriggerNode}
      type={type ?? 'button'}
      aria-expanded={open}
      aria-haspopup="true"
      disabled={disabled || props.disabled}
    >
      {children}
    </button>
  );
});

TooltipTrigger.displayName = 'TooltipTrigger';

export type TooltipContentProps =
  React.HTMLAttributes<HTMLDivElement> & {
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    alignOffset?: number;
    avoidCollisions?: boolean;
    forceMount?: boolean;
  };

type TooltipPosition = {
  top: number;
  left: number;
  side: 'top' | 'right' | 'bottom' | 'left';
};

export const TooltipContent = React.forwardRef<
  HTMLDivElement,
  TooltipContentProps
>(function TooltipContent(
  {
    children,
    className = '',
    side = 'top',
    align = 'center',
    sideOffset = 8,
    alignOffset = 0,
    avoidCollisions = true,
    forceMount = false,
    style,
    onMouseEnter,
    onMouseLeave,
    ...props
  },
  forwardedRef
) {
  const {
    open,
    setOpen,
    triggerRef,
    contentId,
    scheduleClose,
    cancelTimers,
  } = useTooltipContext();

  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = React.useState(false);

  const [position, setPosition] =
    React.useState<TooltipPosition | null>(null);

  React.useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  const setContentNode = React.useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;

      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current;
    const content = contentRef.current;

    if (!trigger || !content) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 8;

    let resolvedSide = side;
    let top = 0;
    let left = 0;

    const getTop = (
      selectedSide: typeof resolvedSide
    ) => {
      if (selectedSide === 'top') {
        return triggerRect.top - contentRect.height - sideOffset;
      }

      if (selectedSide === 'bottom') {
        return triggerRect.bottom + sideOffset;
      }

      return (
        triggerRect.top +
        (triggerRect.height - contentRect.height) / 2
      );
    };

    const getLeft = (
      selectedSide: typeof resolvedSide
    ) => {
      if (selectedSide === 'left') {
        return triggerRect.left - contentRect.width - sideOffset;
      }

      if (selectedSide === 'right') {
        return triggerRect.right + sideOffset;
      }

      if (align === 'start') {
        return triggerRect.left + alignOffset;
      }

      if (align === 'end') {
        return (
          triggerRect.right -
          contentRect.width +
          alignOffset
        );
      }

      return (
        triggerRect.left +
        (triggerRect.width - contentRect.width) / 2 +
        alignOffset
      );
    };

    top = getTop(resolvedSide);
    left = getLeft(resolvedSide);

    if (avoidCollisions) {
      const oppositeSide = {
        top: 'bottom',
        bottom: 'top',
        left: 'right',
        right: 'left',
      } as const;

      const topOverflow = top < margin;
      const bottomOverflow =
        top + contentRect.height > viewportHeight - margin;

      const leftOverflow = left < margin;
      const rightOverflow =
        left + contentRect.width > viewportWidth - margin;

      if (
        (resolvedSide === 'top' && topOverflow) ||
        (resolvedSide === 'bottom' && bottomOverflow) ||
        (resolvedSide === 'left' && leftOverflow) ||
        (resolvedSide === 'right' && rightOverflow)
      ) {
        const alternativeSide = oppositeSide[resolvedSide];

        const alternativeTop = getTop(alternativeSide);
        const alternativeLeft = getLeft(alternativeSide);

        const alternativeFits =
          alternativeTop >= margin &&
          alternativeTop + contentRect.height <=
            viewportHeight - margin &&
          alternativeLeft >= margin &&
          alternativeLeft + contentRect.width <=
            viewportWidth - margin;

        if (alternativeFits) {
          resolvedSide = alternativeSide;
          top = alternativeTop;
          left = alternativeLeft;
        }
      }

      left = Math.max(
        margin,
        Math.min(
          left,
          viewportWidth - contentRect.width - margin
        )
      );

      top = Math.max(
        margin,
        Math.min(
          top,
          viewportHeight - contentRect.height - margin
        )
      );
    }

    setPosition({
      top: top + window.scrollY,
      left: left + window.scrollX,
      side: resolvedSide,
    });
  }, [
    align,
    alignOffset,
    avoidCollisions,
    side,
    sideOffset,
    triggerRef,
  ]);

  React.useLayoutEffect(() => {
    if (!mounted || (!open && !forceMount)) {
      return;
    }

    updatePosition();

    const trigger = triggerRef.current;
    const content = contentRef.current;

    if (!trigger || !content) {
      return;
    }

    let frame = 0;

    const schedulePositionUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updatePosition);
    };

    window.addEventListener('resize', schedulePositionUpdate);
    window.addEventListener(
      'scroll',
      schedulePositionUpdate,
      true
    );

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(schedulePositionUpdate)
        : null;

    observer?.observe(trigger);
    observer?.observe(content);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(
        'resize',
        schedulePositionUpdate
      );
      window.removeEventListener(
        'scroll',
        schedulePositionUpdate,
        true
      );
      observer?.disconnect();
    };
  }, [
    mounted,
    open,
    forceMount,
    updatePosition,
    triggerRef,
  ]);

  if (!mounted || (!open && !forceMount)) {
    return null;
  }

  const content = (
    <div
      {...props}
      ref={setContentNode}
      id={contentId}
      role="tooltip"
      data-state={open ? 'open' : 'closed'}
      data-side={position?.side ?? side}
      className={[
        'z-[9999] max-w-[min(20rem,calc(100vw-1rem))]',
        'rounded-lg border border-white/10',
        'bg-neutral-950/95 px-3 py-2',
        'text-xs leading-relaxed text-neutral-100',
        'shadow-xl shadow-black/20 backdrop-blur-xl',
        'transition-opacity duration-150',
        open ? 'opacity-100' : 'pointer-events-none opacity-0',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        position: 'absolute',
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
        ...style,
      }}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        cancelTimers();
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        scheduleClose();
      }}
    >
      {children}
    </div>
  );

  return createPortal(content, document.body);
});

TooltipContent.displayName = 'TooltipContent';

export type SimpleTooltipProps = {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: TooltipContentProps['side'];
  align?: TooltipContentProps['align'];
  delayDuration?: number;
  className?: string;
  disabled?: boolean;
};

export function SimpleTooltip({
  children,
  content,
  side = 'top',
  align = 'center',
  delayDuration,
  className,
  disabled = false,
}: SimpleTooltipProps) {
  return (
    <Tooltip delayDuration={delayDuration} disabled={disabled}>
      <TooltipTrigger asChild>
        {children}
      </TooltipTrigger>

      <TooltipContent side={side} align={align} className={className}>
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

export default Tooltip;
