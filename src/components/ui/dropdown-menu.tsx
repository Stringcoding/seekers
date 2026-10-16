'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useId,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils/cn';
import { ChevronRight, Check } from 'lucide-react';

// =============================================
// 1. CONTEXT
// =============================================

type DropdownAlign = 'start' | 'center' | 'end';
type DropdownSide = 'top' | 'right' | 'bottom' | 'left';

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  closeOnSelect: boolean;
  align: DropdownAlign;
  contentId: string;
}

const DropdownContext = createContext<
  DropdownContextType | undefined
>(undefined);

const useDropdown = () => {
  const context = useContext(DropdownContext);

  if (!context) {
    throw new Error(
      'Dropdown components must be used within a DropdownMenu provider'
    );
  }

  return context;
};

// =============================================
// 2. ROOT COMPONENT
// =============================================

export interface DropdownMenuProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  closeOnSelect?: boolean;
  align?: DropdownAlign;
}

export const DropdownMenu = ({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  closeOnSelect = true,
  align = 'start',
}: DropdownMenuProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] =
    useState(defaultOpen);

  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const contentId = useId();

  const isControlled = controlledOpen !== undefined;

  const isOpen = isControlled
    ? controlledOpen
    : uncontrolledOpen;

  const setIsOpen = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen === isOpen) {
        return;
      }

      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, isOpen, onOpenChange]
  );

  // Close when the user clicks outside the trigger and menu.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsidePointerDown = (
      event: PointerEvent
    ) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      const clickedTrigger =
        triggerRef.current?.contains(target) ?? false;

      const clickedContent =
        contentRef.current?.contains(target) ?? false;

      if (!clickedTrigger && !clickedContent) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      'pointerdown',
      handleOutsidePointerDown,
      true
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsidePointerDown,
        true
      );
    };
  }, [isOpen, setIsOpen]);

  // Close on Escape and return focus to the trigger.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      setIsOpen(false);

      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    };

    document.addEventListener(
      'keydown',
      handleEscape,
      true
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleEscape,
        true
      );
    };
  }, [isOpen, setIsOpen]);

  return (
    <DropdownContext.Provider
      value={{
        isOpen,
        setIsOpen,
        triggerRef,
        contentRef,
        closeOnSelect,
        align,
        contentId,
      }}
    >
      <div className="relative inline-block">
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

// =============================================
// 3. TRIGGER
// =============================================

export interface DropdownMenuTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
  disabled?: boolean;
}

export const DropdownMenuTrigger = ({
  children,
  asChild = false,
  className,
  disabled = false,
}: DropdownMenuTriggerProps) => {
  const {
    isOpen,
    setIsOpen,
    triggerRef,
    contentId,
  } = useDropdown();

  const handleClick = (
    event: React.MouseEvent<HTMLElement>
  ) => {
    if (disabled || event.defaultPrevented) {
      return;
    }

    setIsOpen(!isOpen);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLElement>
  ) => {
    if (disabled || event.defaultPrevented) {
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp'
    ) {
      event.preventDefault();

      setIsOpen(true);

      requestAnimationFrame(() => {
        const items =
          contentRef.current?.querySelectorAll<HTMLElement>(
            '[role="menuitem"]:not([aria-disabled="true"])'
          );

        if (!items?.length) {
          return;
        }

        const target =
          event.key === 'ArrowUp'
            ? items[items.length - 1]
            : items[0];

        target?.focus();
      });

      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setIsOpen(!isOpen);
    }
  };

  const { contentRef } = useDropdown();

  if (asChild && React.isValidElement(children)) {
    const child =
      children as React.ReactElement<any>;

    const childProps = child.props as {
      className?: string;
      onClick?: (
        event: React.MouseEvent<HTMLElement>
      ) => void;
      onKeyDown?: (
        event: React.KeyboardEvent<HTMLElement>
      ) => void;
      disabled?: boolean;
      ref?: React.Ref<HTMLElement>;
    };

    const originalRef = childProps.ref;

    return React.cloneElement(child, {
      ref: (node: HTMLElement | null) => {
        triggerRef.current = node;

        if (typeof originalRef === 'function') {
          originalRef(node);
        } else if (originalRef) {
          (
            originalRef as React.MutableRefObject<
              HTMLElement | null
            >
          ).current = node;
        }
      },

      className: cn(
        childProps.className,
        className
      ),

      onClick: (
        event: React.MouseEvent<HTMLElement>
      ) => {
        childProps.onClick?.(event);
        handleClick(event);
      },

      onKeyDown: (
        event: React.KeyboardEvent<HTMLElement>
      ) => {
        childProps.onKeyDown?.(event);
        handleKeyDown(event);
      },

      'aria-expanded': isOpen,
      'aria-haspopup': 'menu',
      'aria-controls': contentId,
      disabled: disabled || childProps.disabled,
    });
  }

  return (
    <button
      ref={(node) => {
        triggerRef.current = node;
      }}
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'px-4 py-2.5 rounded-2xl',
        'text-sm font-medium text-foreground',
        'bg-card/40 backdrop-blur-xl',
        'border border-white/15 dark:border-white/10',
        'hover:bg-card/60 hover:border-white/25',
        'hover:shadow-lg hover:shadow-primary/5',
        'active:scale-[0.98] transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary/40',
        disabled &&
          'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-expanded={isOpen}
      aria-haspopup="menu"
      aria-controls={contentId}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

// =============================================
// 4. PORTAL
// =============================================

export interface DropdownMenuPortalProps {
  children: React.ReactNode;
}

export const DropdownMenuPortal = ({
  children,
}: DropdownMenuPortalProps) => {
  const { isOpen } = useDropdown();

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
    <>{children}</>,
    document.body
  );
};

// =============================================
// 5. CONTENT
// =============================================

export interface DropdownMenuContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  sideOffset?: number;
  alignOffset?: number;
  side?: DropdownSide;
  align?: DropdownAlign;
  glow?: boolean;
}

interface DropdownPosition {
  top: number;
  left: number;
  ready: boolean;
}

export const DropdownMenuContent = ({
  children,
  className,
  side = 'bottom',
  align: propAlign,
  sideOffset = 6,
  alignOffset = 0,
  glow = true,
  style,
  onKeyDown,
  ...props
}: DropdownMenuContentProps) => {
  const {
    isOpen,
    triggerRef,
    contentRef,
    align: contextAlign,
    contentId,
  } = useDropdown();

  const localContentRef =
    useRef<HTMLDivElement | null>(null);

  const [position, setPosition] =
    useState<DropdownPosition>({
      top: 0,
      left: 0,
      ready: false,
    });

  const finalAlign = propAlign ?? contextAlign;

  // Keep the context ref synchronized with the actual content.
  const setContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      localContentRef.current = node;
      contentRef.current = node;
    },
    [contentRef]
  );

  const calculatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const content = localContentRef.current;

    if (
      !trigger ||
      !content ||
      !trigger.isConnected ||
      !content.isConnected
    ) {
      return;
    }

    const triggerRect =
      trigger.getBoundingClientRect();

    const contentRect =
      content.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const edgePadding = 12;

    let top = 0;
    let left = 0;

    // Vertical positioning.
    switch (side) {
      case 'bottom':
        top = triggerRect.bottom + sideOffset;
        break;

      case 'top':
        top =
          triggerRect.top -
          contentRect.height -
          sideOffset;
        break;

      case 'left':
      case 'right':
        if (finalAlign === 'start') {
          top = triggerRect.top + alignOffset;
        } else if (finalAlign === 'center') {
          top =
            triggerRect.top +
            (triggerRect.height -
              contentRect.height) /
              2 +
            alignOffset;
        } else {
          top =
            triggerRect.bottom -
            contentRect.height +
            alignOffset;
        }

        break;
    }

    // Horizontal positioning.
    switch (side) {
      case 'right':
        left = triggerRect.right + sideOffset;
        break;

      case 'left':
        left =
          triggerRect.left -
          contentRect.width -
          sideOffset;
        break;

      case 'top':
      case 'bottom':
        if (finalAlign === 'start') {
          left = triggerRect.left + alignOffset;
        } else if (finalAlign === 'center') {
          left =
            triggerRect.left +
            (triggerRect.width -
              contentRect.width) /
              2 +
            alignOffset;
        } else {
          left =
            triggerRect.right -
            contentRect.width +
            alignOffset;
        }

        break;
    }

    // Flip horizontally when there is insufficient room.
    if (
      side === 'right' &&
      left + contentRect.width >
        viewportWidth - edgePadding
    ) {
      const alternative =
        triggerRect.left -
        contentRect.width -
        sideOffset;

      if (alternative >= edgePadding) {
        left = alternative;
      }
    } else if (
      side === 'left' &&
      left < edgePadding
    ) {
      const alternative =
        triggerRect.right + sideOffset;

      if (
        alternative + contentRect.width <=
        viewportWidth - edgePadding
      ) {
        left = alternative;
      }
    }

    // Flip vertically when there is insufficient room.
    if (
      side === 'bottom' &&
      top + contentRect.height >
        viewportHeight - edgePadding
    ) {
      const alternative =
        triggerRect.top -
        contentRect.height -
        sideOffset;

      if (alternative >= edgePadding) {
        top = alternative;
      }
    } else if (
      side === 'top' &&
      top < edgePadding
    ) {
      const alternative =
        triggerRect.bottom + sideOffset;

      if (
        alternative + contentRect.height <=
        viewportHeight - edgePadding
      ) {
        top = alternative;
      }
    }

    // Clamp to the viewport.
    const maxLeft = Math.max(
      edgePadding,
      viewportWidth -
        contentRect.width -
        edgePadding
    );

    const maxTop = Math.max(
      edgePadding,
      viewportHeight -
        contentRect.height -
        edgePadding
    );

    left = Math.min(
      Math.max(left, edgePadding),
      maxLeft
    );

    top = Math.min(
      Math.max(top, edgePadding),
      maxTop
    );

    setPosition({
      top,
      left,
      ready: true,
    });
  }, [
    triggerRef,
    side,
    finalAlign,
    sideOffset,
    alignOffset,
  ]);

  // Measure after the menu has rendered.
  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition((previous) => ({
        ...previous,
        ready: false,
      }));

      return;
    }

    const trigger = triggerRef.current;
    const content = localContentRef.current;

    if (!trigger || !content) {
      return;
    }

    calculatePosition();

    const handleViewportChange = () => {
      calculatePosition();
    };

    window.addEventListener(
      'resize',
      handleViewportChange
    );

    // Capture scrolling from nested scroll containers.
    window.addEventListener(
      'scroll',
      handleViewportChange,
      true
    );

    let resizeObserver: ResizeObserver | undefined;

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(
        handleViewportChange
      );

      resizeObserver.observe(trigger);
      resizeObserver.observe(content);
    }

    return () => {
      window.removeEventListener(
        'resize',
        handleViewportChange
      );

      window.removeEventListener(
        'scroll',
        handleViewportChange,
        true
      );

      resizeObserver?.disconnect();
    };
  }, [
    isOpen,
    calculatePosition,
    triggerRef,
    children,
  ]);

  // Arrow-key navigation between menu items.
  const handleMenuKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    const content = localContentRef.current;

    if (!content) {
      return;
    }

    const items = Array.from(
      content.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)'
      )
    ).filter(
      (item) =>
        !item.hasAttribute('hidden') &&
        item.getAttribute('aria-hidden') !== 'true'
    );

    if (!items.length) {
      return;
    }

    const currentIndex = items.indexOf(
      document.activeElement as HTMLElement
    );

    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex =
          currentIndex < 0
            ? 0
            : (currentIndex + 1) % items.length;
        break;

      case 'ArrowUp':
        event.preventDefault();
        nextIndex =
          currentIndex < 0
            ? items.length - 1
            : (currentIndex - 1 + items.length) %
              items.length;
        break;

      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;

      case 'End':
        event.preventDefault();
        nextIndex = items.length - 1;
        break;

      default:
        return;
    }

    items[nextIndex]?.focus();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      {...props}
      ref={setContentRef}
      id={contentId}
      role="menu"
      aria-orientation="vertical"
      onKeyDown={handleMenuKeyDown}
      className={cn(
        'fixed min-w-[210px] max-w-[min(320px,calc(100vw-24px))]',
        'max-h-[calc(100dvh-24px)] overflow-x-hidden overflow-y-auto',
        'bg-card/70 backdrop-blur-2xl',
        'border border-white/15 dark:border-white/10',
        'rounded-2xl shadow-2xl shadow-black/20',
        'pointer-events-auto p-1.5 z-[100]',
        'animate-in zoom-in-95 fade-in-0 duration-150 ease-out',
        className
      )}
      style={{
        ...style,
        top: position.top,
        left: position.left,
        visibility: position.ready
          ? style?.visibility
          : 'hidden',
      }}
    >
      {/* Ambient background light */}
      {glow && (
        <div
          className={cn(
            'absolute -top-12 -right-12',
            'w-28 h-28 bg-primary/15',
            'rounded-full blur-2xl',
            'pointer-events-none -z-10'
          )}
          aria-hidden="true"
        />
      )}

      {children}
    </div>
  );
};

// =============================================
// 6. ITEMS
// =============================================

export interface DropdownMenuItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  inset?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export const DropdownMenuItem = ({
  className,
  children,
  inset = false,
  disabled = false,
  onSelect,
  onClick,
  type = 'button',
  ...props
}: DropdownMenuItemProps) => {
  const { setIsOpen, closeOnSelect } = useDropdown();

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onClick?.(event);

    if (
      disabled ||
      event.defaultPrevented
    ) {
      return;
    }

    onSelect?.();

    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      {...props}
      type={type}
      role="menuitem"
      aria-disabled={disabled || undefined}
      className={cn(
        'w-full flex items-center gap-2.5',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10',
        'hover:text-foreground',
        'focus:bg-white/10 focus:text-foreground',
        'focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled &&
          'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};

// =============================================
// 7. CHECKBOX ITEM
// =============================================

export interface DropdownMenuCheckboxItemProps {
  children: React.ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  inset?: boolean;
}

export const DropdownMenuCheckboxItem = ({
  children,
  checked,
  onCheckedChange,
  disabled = false,
  className,
  inset = false,
}: DropdownMenuCheckboxItemProps) => {
  const { setIsOpen, closeOnSelect } = useDropdown();

  const handleClick = () => {
    if (disabled) {
      return;
    }

    onCheckedChange(!checked);

    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      className={cn(
        'w-full flex items-center gap-3',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10',
        'hover:text-foreground',
        'focus:bg-white/10 focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled &&
          'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
    >
      <span
        className={cn(
          'w-4 h-4 rounded-md border',
          'flex items-center justify-center shrink-0',
          'transition-all duration-200',
          checked
            ? 'bg-primary border-primary shadow-sm shadow-primary/30'
            : 'border-white/20 bg-white/5'
        )}
      >
        {checked && (
          <Check
            className="h-3 w-3 text-primary-foreground stroke-[3]"
          />
        )}
      </span>

      <span className="flex-1 text-left">
        {children}
      </span>
    </button>
  );
};

// =============================================
// 8. RADIO ITEM
// =============================================

export interface DropdownMenuRadioItemProps {
  children: React.ReactNode;
  value: string;
  selected: boolean;
  onSelect: (value: string) => void;
  disabled?: boolean;
  className?: string;
  inset?: boolean;
}

export const DropdownMenuRadioItem = ({
  children,
  value,
  selected,
  onSelect,
  disabled = false,
  className,
  inset = false,
}: DropdownMenuRadioItemProps) => {
  const { setIsOpen, closeOnSelect } = useDropdown();

  const handleClick = () => {
    if (disabled) {
      return;
    }

    onSelect(value);

    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      className={cn(
        'w-full flex items-center gap-3',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10',
        'hover:text-foreground',
        'focus:bg-white/10 focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled &&
          'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
    >
      <span
        className={cn(
          'w-4 h-4 rounded-full border',
          'flex items-center justify-center shrink-0',
          'transition-all duration-200',
          selected
            ? 'border-primary ring-2 ring-primary/20 bg-primary/10'
            : 'border-white/20 bg-white/5'
        )}
      >
        {selected && (
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
        )}
      </span>

      <span className="flex-1 text-left">
        {children}
      </span>
    </button>
  );
};

// =============================================
// 9. SUB-MENU
// =============================================

export interface DropdownMenuSubProps {
  children: React.ReactNode;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export const DropdownMenuSub = ({
  children,
  label,
  icon,
  disabled = false,
  className,
}: DropdownMenuSubProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const subTriggerRef =
    useRef<HTMLButtonElement>(null);

  const subContentRef =
    useRef<HTMLDivElement>(null);

  const { isOpen: parentIsOpen } = useDropdown();

  useEffect(() => {
    if (!isOpen || !parentIsOpen) {
      setIsOpen(false);
      return;
    }

    const handleOutsidePointerDown = (
      event: PointerEvent
    ) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      const clickedTrigger =
        subTriggerRef.current?.contains(target) ??
        false;

      const clickedContent =
        subContentRef.current?.contains(target) ??
        false;

      if (!clickedTrigger && !clickedContent) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      'pointerdown',
      handleOutsidePointerDown,
      true
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsidePointerDown,
        true
      );
    };
  }, [isOpen, parentIsOpen]);

  return (
    <div className="relative">
      <button
        ref={subTriggerRef}
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'px-3 py-2 rounded-xl',
          'text-xs sm:text-sm font-medium text-foreground/90',
          'hover:bg-white/10 dark:hover:bg-white/10',
          'hover:text-foreground',
          'focus:bg-white/10 focus:outline-none',
          'transition-all duration-150 cursor-pointer select-none',
          disabled &&
            'opacity-40 cursor-not-allowed pointer-events-none',
          className
        )}
        onClick={() => {
          if (!disabled) {
            setIsOpen((previous) => !previous);
          }
        }}
        onKeyDown={(event) => {
          if (
            event.key === 'ArrowRight' &&
            !disabled
          ) {
            event.preventDefault();
            setIsOpen(true);
          }

          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setIsOpen(false);
            subTriggerRef.current?.focus();
          }
        }}
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>

        <ChevronRight
          className="h-3.5 w-3.5 text-muted-foreground"
        />
      </button>

      {isOpen && parentIsOpen && (
        <div
          ref={subContentRef}
          role="menu"
          className={cn(
            'absolute left-full top-0 ml-1.5',
            'min-w-[190px] max-w-[min(280px,calc(100vw-24px))]',
            'max-h-[calc(100dvh-24px)] overflow-y-auto',
            'bg-card/80 backdrop-blur-2xl',
            'border border-white/15 dark:border-white/10',
            'rounded-2xl shadow-2xl shadow-black/30',
            'p-1.5 z-[110]',
            'animate-in slide-in-from-left-2 fade-in-0 duration-150'
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};

// =============================================
// 10. LABEL
// =============================================

export interface DropdownMenuLabelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
}

export const DropdownMenuLabel = ({
  className,
  children,
  inset = false,
  ...props
}: DropdownMenuLabelProps) => {
  return (
    <div
      {...props}
      className={cn(
        'px-3 py-1.5 text-[11px] font-semibold',
        'tracking-wider text-muted-foreground uppercase',
        inset && 'pl-8',
        className
      )}
    >
      {children}
    </div>
  );
};

// =============================================
// 11. SEPARATOR
// =============================================

export const DropdownMenuSeparator = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      {...props}
      role="separator"
      className={cn(
        'my-1 h-px bg-white/10 dark:bg-white/5 -mx-1.5',
        className
      )}
    />
  );
};

// =============================================
// 12. SHORTCUT BADGE
// =============================================

export interface DropdownMenuShortcutProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  keys: string[];
}

export const DropdownMenuShortcut = ({
  className,
  keys,
  ...props
}: DropdownMenuShortcutProps) => {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn(
        'ml-auto font-mono text-[10px]',
        'tracking-widest text-muted-foreground',
        'bg-white/5 border border-white/10',
        'rounded-md px-1.5 py-0.5 shadow-inner',
        className
      )}
    >
      {keys.join('+')}
    </span>
  );
};

// =============================================
// 13. GROUP
// =============================================

export interface DropdownMenuGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const DropdownMenuGroup = ({
  className,
  children,
  label,
  ...props
}: DropdownMenuGroupProps) => {
  return (
    <div
      {...props}
      role="group"
      className={cn('py-0.5', className)}
    >
      {label && (
        <DropdownMenuLabel>
          {label}
        </DropdownMenuLabel>
      )}

      {children}
    </div>
  );
};

// =============================================
// 14. EXPORTS
// =============================================

export default DropdownMenu;
