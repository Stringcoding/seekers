'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { ChevronDown, Check, X, Search } from 'lucide-react';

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
  triggerRef: React.RefObject<HTMLButtonElement | null> | null;
  closeOnSelect: boolean;
  placeholder: string;
  searchable: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredOptions: any[];
  disabled: boolean;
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
  placeholder = 'Select an option...',
  disabled = false,
  searchable = false,
  closeOnSelect = true,
  className,
}: SelectProps) => {
  const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(defaultValue);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isControlled = controlledValue !== undefined;
  const selectedValue = isControlled ? controlledValue : uncontrolledValue;

  const setSelectedValue = useCallback(
    (value: string | null) => {
      if (isControlled) {
        onValueChange?.(value || '');
      } else {
        setUncontrolledValue(value);
      }
    },
    [isControlled, onValueChange]
  );

  // Sync selected label
  useEffect(() => {
    const option = options.find((opt) => opt.value === selectedValue);
    setSelectedLabel(option?.label || null);
  }, [selectedValue, options]);

  // ✅ FIX: Derive filtered options with useMemo (no more stale state / extra renders)
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.value.toLowerCase().includes(query) ||
        opt.description?.toLowerCase().includes(query)
    );
  }, [searchQuery, options]);

  // Click outside listener
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isTrigger = triggerRef.current?.contains(target);
      const isDropdown = dropdownRef.current?.contains(target);

      if (!isTrigger && !isDropdown) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const contextValue = {
    isOpen,
    setIsOpen,
    selectedValue,
    setSelectedValue,
    selectedLabel,
    setSelectedLabel,
    triggerRef,
    closeOnSelect,
    placeholder,
    searchable,
    searchQuery,
    setSearchQuery,
    filteredOptions,
    disabled,
  };

  return (
    <SelectContext.Provider value={contextValue}>
      <div className={cn('relative w-full', className)}>{children}</div>
    </SelectContext.Provider>
  );
};

// =============================================
// 4. TRIGGER
// =============================================

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placeholder?: string;
  glow?: boolean;
}

export const SelectTrigger = ({
  className,
  children,
  placeholder: propPlaceholder,
  glow = false,
  ...props
}: SelectTriggerProps) => {
  const { isOpen, setIsOpen, selectedLabel, triggerRef, placeholder, disabled } = useSelect();

  const displayPlaceholder = propPlaceholder || placeholder;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!disabled) setIsOpen(!isOpen);
    }
    if (e.key === 'ArrowDown' && !isOpen) {
      e.preventDefault();
      if (!disabled) setIsOpen(true);
    }
  };

  return (
    <button
      ref={triggerRef}
      type="button"
      className={cn(
        'flex items-center justify-between gap-2',
        'w-full px-4 py-2.5 rounded-xl text-sm font-medium',
        'bg-card/40 backdrop-blur-2xl',
        'border border-white/20 dark:border-white/10',
        'text-foreground shadow-sm shadow-black/5',
        'hover:bg-card/60 hover:border-white/30 dark:hover:border-white/20',
        'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50',
        'transition-all duration-200 ease-out',
        isOpen && 'border-primary/60 ring-2 ring-primary/30 bg-card/70 shadow-lg shadow-primary/10',
        glow && 'shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)]',
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={() => !disabled && setIsOpen(!isOpen)}
      onKeyDown={handleKeyDown}
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      disabled={disabled}
      {...props}
    >
      <span className={cn('truncate text-left', !selectedLabel && 'text-muted-foreground/70')}>
        {children || selectedLabel || displayPlaceholder}
      </span>
      <ChevronDown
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

export const SelectValue = ({ placeholder: propPlaceholder, children }: SelectValueProps) => {
  const { selectedLabel, placeholder } = useSelect();
  const displayPlaceholder = propPlaceholder || placeholder;

  return <span className="truncate">{children || selectedLabel || displayPlaceholder}</span>;
};

// =============================================
// 6. CONTENT
// =============================================

export interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {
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
  ...props
}: SelectContentProps) => {
  const { isOpen, triggerRef, searchable, searchQuery, setSearchQuery } = useSelect();
  const contentRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);

  const calculatePosition = useCallback(() => {
    if (!triggerRef?.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    if (side === 'bottom') {
      top = triggerRect.bottom + sideOffset;
    } else {
      top = triggerRect.top - contentRect.height - sideOffset;
    }

    switch (align) {
      case 'start':
        left = triggerRect.left;
        break;
      case 'center':
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
        break;
      case 'end':
        left = triggerRect.right - contentRect.width;
        break;
    }

    // Viewport padding safety checks
    const padding = 12;
    if (left < padding) left = padding;
    if (left + contentRect.width > window.innerWidth - padding) {
      left = window.innerWidth - contentRect.width - padding;
    }
    if (top < padding) top = padding;
    if (top + contentRect.height > window.innerHeight - padding) {
      top = window.innerHeight - contentRect.height - padding;
    }

    setPosition({
      top,
      left,
      width: Math.max(triggerRect.width, 220),
    });
  }, [side, align, sideOffset, triggerRef]);

  // Calculate position on open and on window changes
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        calculatePosition();
      }, 10);

      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition, true);

      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', calculatePosition);
        window.removeEventListener('scroll', calculatePosition, true);
      };
    }
  }, [isOpen, calculatePosition]);

  if (!isOpen) return null;

  return (
    <div
      ref={contentRef}
      className={cn(
        'absolute z-[9999] max-h-[320px] overflow-y-auto',
        'rounded-2xl border border-white/20 dark:border-white/10',
        'bg-card/95 backdrop-blur-2xl',
        'shadow-2xl shadow-black/20 dark:shadow-black/50',
        'p-1.5 space-y-1',
        'animate-in fade-in-0 zoom-in-95 duration-200 ease-out',
        className
      )}
      style={{
        position: 'fixed',
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        minWidth: position?.width ?? 220,
      }}
      // ❌ REMOVED: onMouseDown={(e) => e.preventDefault()} — was blocking child clicks
      {...props}
    >
      {/* Search Header */}
      {searchable && (
        <div className="sticky top-0 z-10 p-1.5 -mx-1.5 -mt-1.5 mb-1 bg-card/90 backdrop-blur-2xl border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search options..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full pl-9 pr-8 py-1.5 text-xs rounded-xl',
                'bg-white/10 dark:bg-black/20 border border-white/10',
                'text-foreground placeholder:text-muted-foreground/60',
                'focus:outline-none focus:ring-2 focus:ring-primary/40'
              )}
              onClick={(e) => e.stopPropagation()}
            />
            {searchQuery && (
              <button
                type="button"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-white/10 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery('');
                }}
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      )}

      {children}
    </div>
  );
};

// =============================================
// 7. ITEM
// =============================================

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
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
  ...props
}: SelectItemProps) => {
  const { selectedValue, setSelectedValue, setIsOpen, closeOnSelect, searchable, setSearchQuery } =
    useSelect();

  const isSelected = selectedValue === value;

  const handleSelect = useCallback(() => {
    if (disabled) return;
    setSelectedValue(value);
    if (closeOnSelect) {
      setIsOpen(false);
      if (searchable) {
        setSearchQuery('');
      }
    }
  }, [disabled, value, setSelectedValue, closeOnSelect, setIsOpen, searchable, setSearchQuery]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect();
    }
  };

  return (
    <div
      className={cn(
        'relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium select-none cursor-pointer',
        'transition-all duration-150 ease-out',
        'hover:bg-white/15 dark:hover:bg-white/10 hover:backdrop-blur-md',
        'focus:bg-white/20 focus:outline-none',
        isSelected && 'bg-primary/20 text-primary font-semibold border border-primary/30',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      // ✅ FIX: Use onPointerDown instead of onClick
      // Fires before the outside-click listener and before focus is lost,
      // so the selection always commits.
      onPointerDown={(e) => {
        // Prevent the trigger from being blurred before we handle selection
        e.preventDefault();
        e.stopPropagation();
        handleSelect();
      }}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0 text-muted-foreground/80">{icon}</span>}
      <div className="flex-1 min-w-0">
        <div className="truncate">{children}</div>
        {description && (
          <div className="text-xs text-muted-foreground/70 font-normal truncate">{description}</div>
        )}
      </div>
      {isSelected && <Check className="h-4 w-4 flex-shrink-0 text-primary" />}
    </div>
  );
};

// =============================================
// 8. GROUP & LABEL
// =============================================

export interface SelectGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const SelectGroup = ({ className, children, label, ...props }: SelectGroupProps) => {
  return (
    <div className={cn('py-1 space-y-0.5', className)} {...props}>
      {label && (
        <div className="px-3 py-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
          {label}
        </div>
      )}
      {children}
    </div>
  );
};

export interface SelectLabelProps extends React.HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
}

export const SelectLabel = ({ className, children, inset = false, ...props }: SelectLabelProps) => {
  return (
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
};

// =============================================
// 9. SEPARATOR
// =============================================

export const SelectSeparator = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('my-1 h-px bg-white/10 dark:bg-white/5 -mx-1.5', className)}
      {...props}
    />
  );
};

// =============================================
// 10. HELPER COMPONENTS
// =============================================

export interface SelectEmptyProps {
  children?: React.ReactNode;
  message?: string;
}

export const SelectEmpty = ({ children, message = 'No options found' }: SelectEmptyProps) => {
  return (
    <div className="px-3 py-6 text-xs text-muted-foreground/70 text-center font-medium">
      {children || message}
    </div>
  );
};

export const SelectLoading = () => {
  return (
    <div className="px-3 py-6 text-xs text-muted-foreground text-center flex items-center justify-center gap-2 font-medium">
      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      Loading options...
    </div>
  );
};

// =============================================
// 11. EXPORTS
// =============================================

export default Select;
