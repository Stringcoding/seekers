'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils/cn';
import { Check, ChevronDown, Search, X } from 'lucide-react';

// =============================================
// 1. CONTEXT
// =============================================

interface SelectContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  selectedValue: string | null;
  setSelectedValue: (value: string | null) => void;
  selectedLabel: string | null;
  setSelectedLabel: (label: string | null) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  closeOnSelect: boolean;
  placeholder: string;
  searchable: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredOptions: SelectOption[];
  disabled: boolean;
  registerOption: (value: string, label: string) => void;
}

const SelectContext = createContext<SelectContextType | undefined>(undefined);

const useSelect = () => {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error('Select components must be used within a Select provider');
  }

  return context;
};

// =============================================
// 2. OPTION TYPE
// =============================================

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
  [key: string]: any;
}

// =============================================
// 3. ROOT COMPONENT
// =============================================

export interface SelectProps {
  children: React.ReactNode;
  options?: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  closeOnSelect?: boolean;
  className?: string;
}

export const Select = ({
  children,
  options = [],
  value: controlledValue,
  defaultValue = null,
  onValueChange,
  placeholder = 'Select an option…',
  disabled = false,
  searchable = false,
  closeOnSelect = true,
  className,
}: SelectProps) => {
  const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(
    defaultValue
  );
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [registeredLabels, setRegisteredLabels] = useState<
    Record<string, string>
  >({});
  const [isOpen, setIsOpenState] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isControlled = controlledValue !== undefined;
  const selectedValue = isControlled ? controlledValue : uncontrolledValue;

  const setIsOpen = useCallback(
    (open: boolean) => {
      if (disabled) {
        setIsOpenState(false);
        return;
      }

      setIsOpenState(open);
      if (!open) {
        setSearchQuery('');
      }
    },
    [disabled]
  );

  const setSelectedValue = useCallback(
    (nextValue: string | null) => {
      if (isControlled) {
        onValueChange?.(nextValue ?? '');
      } else {
        setUncontrolledValue(nextValue);
        onValueChange?.(nextValue ?? '');
      }
    },
    [isControlled, onValueChange]
  );

  const registerOption = useCallback((optionValue: string, label: string) => {
    setRegisteredLabels((previous) => {
      if (previous[optionValue] === label) {
        return previous;
      }

      return {
        ...previous,
        [optionValue]: label,
      };
    });
  }, []);

  const optionLabel = useMemo(() => {
    const option = options.find((item) => item.value === selectedValue);

    return (
      option?.label ??
      (selectedValue != null ? registeredLabels[selectedValue] : undefined) ??
      null
    );
  }, [options, selectedValue, registeredLabels]);

  useEffect(() => {
    setSelectedLabel(optionLabel);
  }, [optionLabel]);

  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return options;
    }
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query) ||
        option.description?.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  // Close when clicking outside the trigger and actual dropdown content.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      const insideTrigger = triggerRef.current?.contains(target) ?? false;
      const insideContent = contentRef.current?.contains(target) ?? false;
      if (!insideTrigger && !insideContent) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [isOpen, setIsOpen]);

  // Restore focus when Escape closes the dropdown.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  useEffect(() => {
    if (disabled) {
      setIsOpenState(false);
    }
  }, [disabled]);

  const contextValue = useMemo(
    () => ({
      isOpen,
      setIsOpen,
      selectedValue,
      setSelectedValue,
      selectedLabel,
      setSelectedLabel,
      triggerRef,
      contentRef,
      closeOnSelect,
      placeholder,
      searchable,
      searchQuery,
      setSearchQuery,
      filteredOptions,
      disabled,
      registerOption,
    }),
    [
      isOpen,
      setIsOpen,
      selectedValue,
      setSelectedValue,
      selectedLabel,
      closeOnSelect,
      placeholder,
      searchable,
      searchQuery,
      filteredOptions,
      disabled,
      registerOption,
    ]
  );

  return (
    <SelectContext.Provider value={contextValue}>
      <div className={cn('relative w-full', className)}>{children}</div>
    </SelectContext.Provider>
  );
};

// =============================================
// 4. TRIGGER
// =============================================

export interface SelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placeholder?: string;
  glow?: boolean;
}

export const SelectTrigger = ({
  className,
  children,
  placeholder: propPlaceholder,
  glow = false,
  onClick,
  onKeyDown,
  ...props
}: SelectTriggerProps) => {
  const {
    isOpen,
    setIsOpen,
    selectedLabel,
    triggerRef,
    placeholder,
    disabled,
  } = useSelect();

  const displayPlaceholder = propPlaceholder || placeholder;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented || disabled) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);

    if (event.defaultPrevented || disabled) {
      return;
    }
    setIsOpen(!isOpen);
  };

  return (
    <button
      {...props}
      ref={triggerRef}
      type={props.type ?? 'button'}
      className={cn(
        'flex items-center justify-between gap-2',
        'w-full px-4 py-2.5 rounded-xl text-sm font-medium',
        'bg-card/40 backdrop-blur-2xl',
        'border border-white/20 dark:border-white/10',
        'text-foreground shadow-sm shadow-black/5',
        'hover:bg-card/60 hover:border-white/30 dark:hover:border-white/20',
        'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50',
        'transition-all duration-200 ease-out',
        isOpen &&
          'border-primary/60 ring-2 ring-primary/30 bg-card/70 shadow-lg shadow-primary/10',
        glow && 'shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)]',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      disabled={disabled}
    >
      <span
        className={cn(
          'truncate text-left',
          !selectedLabel && 'text-muted-foreground/70'
        )}
      >
        {children || selectedLabel || displayPlaceholder}
      </span>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          'h-4 w-4 flex-shrink-0 text-muted-foreground/80',
          'transition-transform duration-300 ease-out',
          isOpen && 'rotate-180 text-primary'
        )}
      />
    </button>
  );
};

// =============================================
// 5. VALUE
// =============================================

export interface SelectValueProps {
  placeholder?: string;
  children?: React.ReactNode;
}

export const SelectValue = ({
  placeholder: propPlaceholder,
  children,
}: SelectValueProps) => {
  const { selectedLabel, placeholder } = useSelect();

  return <>{children || selectedLabel || propPlaceholder || placeholder}</>;
};

// =============================================
// 6. CONTENT
// =============================================

export interface SelectContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'bottom';
  sideOffset?: number;
}

export const SelectContent = ({
  className,
  children,
  align = 'start',
  side = 'bottom',
  sideOffset = 6,
  style,
  ...props
}: SelectContentProps) => {
  const {
    isOpen,
    triggerRef,
    contentRef,
    searchable,
    searchQuery,
    setSearchQuery,
  } = useSelect();

  const localRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const setContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;

      // Share the real content element with the outside-click handler.
      (
        contentRef as React.MutableRefObject<HTMLDivElement | null>
      ).current = node;
    },
    [contentRef]
  );

  const calculatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const content = localRef.current;

    if (!trigger || !content) {
      return;
    }
    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();
    const viewportPadding = 12;
    const gap = Math.max(0, sideOffset);
    const availableBelow =
      window.innerHeight - triggerRect.bottom - gap - viewportPadding;
    const availableAbove = triggerRect.top - gap - viewportPadding;
    let resolvedSide = side;
    if (
      side === 'bottom' &&
      availableBelow < Math.min(contentRect.height, 180) &&
      availableAbove > availableBelow
    ) {
      resolvedSide = 'top';
    } else if (
      side === 'top' &&
      availableAbove < Math.min(contentRect.height, 180) &&
      availableBelow > availableAbove
    ) {
      resolvedSide = 'bottom';
    }
    const maxHeight = Math.max(
      100,
      Math.min(
        320,
        resolvedSide === 'bottom' ? availableBelow : availableAbove
      )
    );
    let top =
      resolvedSide === 'bottom'
        ? triggerRect.bottom + gap
        : triggerRect.top - Math.min(contentRect.height, maxHeight) - gap;
    let left: number;
    switch (align) {
      case 'center':
        left =
          triggerRect.left + (triggerRect.width - contentRect.width) / 2;
        break;
      case 'end':
        left = triggerRect.right - contentRect.width;
        break;
      default:
        left = triggerRect.left;
    }
    const maxLeft = Math.max(
      viewportPadding,
      window.innerWidth - contentRect.width - viewportPadding
    );
    left = Math.min(Math.max(left, viewportPadding), maxLeft);
    top = Math.max(
      viewportPadding,
      Math.min(
        top,
        window.innerHeight -
          Math.min(contentRect.height, maxHeight) -
          viewportPadding
      )
    );
    setPosition({
      top,
      left,
      width: Math.max(triggerRect.width, 220),
      maxHeight,
    });
  }, [triggerRef, side, sideOffset, align]);

  useEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return;
    }

    let frame = 0;
    const updatePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(calculatePosition);
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && localRef.current
        ? new ResizeObserver(updatePosition)
        : null;
    if (localRef.current) {
      resizeObserver?.observe(localRef.current);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      resizeObserver?.disconnect();
    };
  }, [isOpen, calculatePosition]);

  useEffect(() => {
    if (!isOpen || !searchable) {
      return;
    }

    const input = localRef.current?.querySelector<HTMLInputElement>(
      'input[data-select-search]'
    );
    input?.focus();
  }, [isOpen, searchable]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      {...props}
      ref={setContentRef}
      role="listbox"
      className={cn(
        'fixed z-[9999] max-h-[320px] overflow-y-auto overscroll-contain',
        'rounded-2xl border border-white/20 dark:border-white/10',
        'bg-card/95 backdrop-blur-2xl',
        'shadow-2xl shadow-black/20 dark:shadow-black/50',
        'p-1.5 space-y-1',
        'animate-in fade-in-0 zoom-in-95 duration-200 ease-out',
        className
      )}
      style={{
        ...style,
        top: position?.top ?? -10000,
        left: position?.left ?? -10000,
        width: position?.width,
        minWidth: position?.width ?? 220,
        maxHeight: position?.maxHeight ?? 320,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      {searchable && (
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <input
            data-select-search
            type="text"
            placeholder="Search options..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setSearchQuery('');
              }
            }}
            className={cn(
              'w-full pl-9 pr-8 py-1.5 text-xs rounded-xl',
              'bg-white/10 dark:bg-black/20 border border-white/10',
              'text-foreground placeholder:text-muted-foreground/60',
              'focus:outline-none focus:ring-2 focus:ring-primary/40'
            )}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-white/10 transition-colors"
              onClick={() => setSearchQuery('')}
            >
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
      )}
      {children}
    </div>,
    document.body
  );
};

// =============================================
// 7. ITEM
// =============================================

export interface SelectItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
}

export const SelectItem = ({
  value,
  children,
  disabled = false,
  icon,
  description,
  className,
  onClick,
  onKeyDown,
  ...props
}: SelectItemProps) => {
  const {
    selectedValue,
    setSelectedValue,
    setIsOpen,
    closeOnSelect,
    searchable,
    setSearchQuery,
    registerOption,
    setSelectedLabel,
    triggerRef,
  } = useSelect();

  const isSelected = selectedValue === value;
  const label = typeof children === 'string' ? children : value;

  useEffect(() => {
    registerOption(value, label);
  }, [value, label, registerOption]);

  const handleSelect = useCallback(() => {
    if (disabled) {
      return;
    }

    setSelectedValue(value);
    setSelectedLabel(label);
    if (closeOnSelect) {
      setIsOpen(false);
      if (searchable) {
        setSearchQuery('');
      }
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, [
    disabled,
    value,
    label,
    setSelectedValue,
    setSelectedLabel,
    closeOnSelect,
    setIsOpen,
    searchable,
    setSearchQuery,
    triggerRef,
  ]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelect();
      return;
    }
    const listbox = event.currentTarget.closest('[role="listbox"]');
    const enabledItems = Array.from(
      listbox?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([aria-disabled="true"])'
      ) ?? []
    );
    const currentIndex = enabledItems.indexOf(event.currentTarget);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowDown') {
      nextIndex = Math.min(currentIndex + 1, enabledItems.length - 1);
    } else if (event.key === 'ArrowUp') {
      nextIndex = Math.max(currentIndex - 1, 0);
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = enabledItems.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    enabledItems[nextIndex]?.focus();
  };

  return (
    <div
      {...props}
      className={cn(
        'relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium select-none cursor-pointer',
        'transition-all duration-150 ease-out',
        'hover:bg-white/15 dark:hover:bg-white/10 hover:backdrop-blur-md',
        'focus:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        isSelected &&
          'bg-primary/20 text-primary font-semibold border border-primary/30',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          handleSelect();
        }
      }}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled}
    >
      {icon && (
        <span className="flex-shrink-0 text-muted-foreground/80">{icon}</span>
      )}
      <div className="flex-1 min-w-0">
        <div className="truncate">{children}</div>
        {description && (
          <div className="text-xs text-muted-foreground/70 font-normal truncate">
            {description}
          </div>
        )}
      </div>
      {isSelected && (
        <Check
          aria-hidden="true"
          className="h-4 w-4 flex-shrink-0 text-primary"
        />
      )}
    </div>
  );
};

// =============================================
// 8. GROUP & LABEL
// =============================================

export interface SelectGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const SelectGroup = ({
  className,
  children,
  label,
  ...props
}: SelectGroupProps) => (
  <div className={cn('py-1 space-y-0.5', className)} {...props}>
    {label && (
      <div className="px-3 py-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
        {label}
      </div>
    )}
    {children}
  </div>
);

export interface SelectLabelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
}

export const SelectLabel = ({
  className,
  children,
  inset = false,
  ...props
}: SelectLabelProps) => (
  <div
    className={cn(
      'px-3 py-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest',
      inset && 'pl-8',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

// =============================================
// 9. SEPARATOR
// =============================================

export const SelectSeparator = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'my-1 h-px bg-white/10 dark:bg-white/5 -mx-1.5',
      className
    )}
    {...props}
  />
);

// =============================================
// 10. HELPER COMPONENTS
// =============================================

export interface SelectEmptyProps {
  children?: React.ReactNode;
  message?: string;
}

export const SelectEmpty = ({
  children,
  message = 'No options found',
}: SelectEmptyProps) => (
  <div className="px-3 py-6 text-xs text-muted-foreground/70 text-center font-medium">
    {children || message}
  </div>
);

export const SelectLoading = () => (
  <div className="px-3 py-6 text-xs text-muted-foreground text-center flex items-center justify-center gap-2 font-medium">
    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
    Loading options...
  </div>
);

// =============================================
// 11. EXPORTS
// =============================================

export default Select;
