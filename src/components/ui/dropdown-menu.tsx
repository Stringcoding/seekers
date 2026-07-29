'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';
import { ChevronRight, Check } from 'lucide-react';

// =============================================
// 1. CONTEXT
// =============================================

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  // ✅ FIXED: Use a more flexible ref type
  triggerRef: React.RefObject<HTMLButtonElement | null> | null;
  closeOnSelect: boolean;
  align: 'start' | 'center' | 'end';
}

const DropdownContext = createContext<DropdownContextType | undefined>(undefined);

const useDropdown = () => {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error('Dropdown components must be used within a DropdownMenu provider');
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
  align?: 'start' | 'center' | 'end';
}

export const DropdownMenu = ({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  closeOnSelect = true,
  align = 'start',
}: DropdownMenuProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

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

  // Handle click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isTrigger = triggerRef.current?.contains(target);
      const isDropdown = dropdownRef.current?.contains(target);

      if (!isTrigger && !isDropdown) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, setIsOpen]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, setIsOpen]);

  return (
    <DropdownContext.Provider
      value={{
        isOpen,
        setIsOpen,
        triggerRef,
        closeOnSelect,
        align,
      }}
    >
      <div className="relative inline-block" ref={dropdownRef}>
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
  const { isOpen, setIsOpen, triggerRef } = useDropdown();

  const handleClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(!isOpen);
    }

    if (e.key === 'ArrowDown' && !isOpen) {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ref: triggerRef,
      onClick: (e: React.MouseEvent) => {
        (children.props as any)?.onClick?.(e);
        handleClick();
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        (children.props as any)?.onKeyDown?.(e);
        handleKeyDown(e);
      },
      'aria-expanded': isOpen,
      'aria-haspopup': true,
      disabled,
    });
  }

  return (
    <button
      ref={triggerRef}
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'px-4 py-2.5 rounded-2xl',
        'text-sm font-medium text-foreground',
        'bg-card/40 backdrop-blur-xl border border-white/15 dark:border-white/10',
        'hover:bg-card/60 hover:border-white/25 hover:shadow-lg hover:shadow-primary/5',
        'active:scale-[0.98] transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary/40',
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-expanded={isOpen}
      aria-haspopup={true}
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

export const DropdownMenuPortal = ({ children }: DropdownMenuPortalProps) => {
  const { isOpen } = useDropdown();

  if (!isOpen) return null;

  return <div className="fixed inset-0 pointer-events-none z-50">{children}</div>;
};

// =============================================
// 5. CONTENT
// =============================================

export interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  sideOffset?: number;
  alignOffset?: number;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  glow?: boolean;
}

export const DropdownMenuContent = ({
  children,
  className,
  side = 'bottom',
  align: propAlign,
  sideOffset = 6,
  alignOffset = 0,
  glow = true,
  ...props
}: DropdownMenuContentProps) => {
  const { isOpen, triggerRef, align: contextAlign } = useDropdown();
  const contentRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const finalAlign = propAlign || contextAlign;

  const calculatePosition = useCallback(() => {
    if (!triggerRef?.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    // Vertical positioning
    switch (side) {
      case 'bottom':
        top = triggerRect.bottom + sideOffset;
        break;
      case 'top':
        top = triggerRect.top - contentRect.height - sideOffset;
        break;
      case 'left':
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.left - contentRect.width - sideOffset;
        break;
      case 'right':
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.right + sideOffset;
        break;
    }

    // Horizontal alignment
    switch (finalAlign) {
      case 'start':
        left = triggerRect.left + alignOffset;
        break;
      case 'center':
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2 + alignOffset;
        break;
      case 'end':
        left = triggerRect.right - contentRect.width + alignOffset;
        break;
    }

    // Prevent floating beyond screen bounds
    if (left < 12) left = 12;
    if (left + contentRect.width > window.innerWidth - 12) {
      left = window.innerWidth - contentRect.width - 12;
    }
    if (top < 12) top = 12;
    if (top + contentRect.height > window.innerHeight - 12) {
      top = window.innerHeight - contentRect.height - 12;
    }

    setPosition({ top, left });
  }, [side, finalAlign, sideOffset, alignOffset, triggerRef]);

  useEffect(() => {
    if (isOpen) {
      calculatePosition();
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition);
      return () => {
        window.removeEventListener('resize', calculatePosition);
        window.removeEventListener('scroll', calculatePosition);
      };
    }
  }, [isOpen, calculatePosition]);

  if (!isOpen) return null;

  return (
    <div
      ref={contentRef}
      className={cn(
        'fixed min-w-[210px] max-w-[320px] overflow-hidden',
        'bg-card/70 backdrop-blur-2xl border border-white/15 dark:border-white/10',
        'rounded-2xl shadow-2xl shadow-black/20',
        'pointer-events-auto p-1.5 z-50',
        'animate-in zoom-in-95 fade-in-0 duration-150 ease-out',
        className
      )}
      style={{
        top: position.top,
        left: position.left,
      }}
      {...props}
    >
      {/* Background ambient light */}
      {glow && (
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-primary/15 rounded-full blur-2xl pointer-events-none -z-10" />
      )}
      {children}
    </div>
  );
};

// =============================================
// 6. ITEMS
// =============================================

export interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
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
  ...props
}: DropdownMenuItemProps) => {
  const { setIsOpen, closeOnSelect } = useDropdown();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    props.onClick?.(e);
    onSelect?.();
    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      className={cn(
        'w-full flex items-center gap-2.5',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10 hover:text-foreground',
        'focus:bg-white/10 focus:text-foreground focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
      {...props}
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
    if (disabled) return;
    onCheckedChange(!checked);
    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      className={cn(
        'w-full flex items-center gap-3',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10 hover:text-foreground',
        'focus:bg-white/10 focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
    >
      <span
        className={cn(
          'w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all duration-200',
          checked
            ? 'bg-primary border-primary shadow-sm shadow-primary/30'
            : 'border-white/20 bg-white/5'
        )}
      >
        {checked && <Check className="h-3 w-3 text-primary-foreground stroke-[3]" />}
      </span>
      <span className="flex-1 text-left">{children}</span>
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
    if (disabled) return;
    onSelect(value);
    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  return (
    <button
      className={cn(
        'w-full flex items-center gap-3',
        'px-3 py-2 rounded-xl',
        'text-xs sm:text-sm font-medium text-foreground/90',
        'hover:bg-white/10 dark:hover:bg-white/10 hover:text-foreground',
        'focus:bg-white/10 focus:outline-none',
        'active:scale-[0.98] transition-all duration-150',
        'cursor-pointer select-none',
        inset && 'pl-8',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled}
      onClick={handleClick}
    >
      <span
        className={cn(
          'w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200',
          selected ? 'border-primary ring-2 ring-primary/20 bg-primary/10' : 'border-white/20 bg-white/5'
        )}
      >
        {selected && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
      </span>
      <span className="flex-1 text-left">{children}</span>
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
  const subTriggerRef = useRef<HTMLButtonElement>(null);
  const subContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!subContentRef.current?.contains(target) && !subTriggerRef.current?.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        ref={subTriggerRef}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'px-3 py-2 rounded-xl',
          'text-xs sm:text-sm font-medium text-foreground/90',
          'hover:bg-white/10 dark:hover:bg-white/10 hover:text-foreground',
          'focus:bg-white/10 focus:outline-none',
          'transition-all duration-150 cursor-pointer select-none',
          disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
          className
        )}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
      {isOpen && (
        <div
          ref={subContentRef}
          className={cn(
            'absolute left-full top-0 ml-1.5',
            'min-w-[190px]',
            'bg-card/80 backdrop-blur-2xl border border-white/15 dark:border-white/10',
            'rounded-2xl shadow-2xl shadow-black/30',
            'p-1.5 z-50',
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

export interface DropdownMenuLabelProps extends React.HTMLAttributes<HTMLDivElement> {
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
      className={cn(
        'px-3 py-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase',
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
// 11. SEPARATOR
// =============================================

export const DropdownMenuSeparator = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('my-1 h-px bg-white/10 dark:bg-white/5 -mx-1.5', className)}
      {...props}
    />
  );
};

// =============================================
// 12. SHORTCUT BADGE
// =============================================

export interface DropdownMenuShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  keys: string[];
}

export const DropdownMenuShortcut = ({
  className,
  keys,
  ...props
}: DropdownMenuShortcutProps) => {
  return (
    <span
      className={cn(
        'ml-auto font-mono text-[10px] tracking-widest text-muted-foreground',
        'bg-white/5 border border-white/10 rounded-md px-1.5 py-0.5 shadow-inner',
        className
      )}
      {...props}
    >
      {keys.join('+')}
    </span>
  );
};

// =============================================
// 13. GROUP
// =============================================

export interface DropdownMenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const DropdownMenuGroup = ({
  className,
  children,
  label,
  ...props
}: DropdownMenuGroupProps) => {
  return (
    <div className={cn('py-0.5', className)} {...props}>
      {label && <DropdownMenuLabel>{label}</DropdownMenuLabel>}
      {children}
      <DropdownMenuSeparator />
    </div>
  );
};

// =============================================
// 14. EXPORTS
// =============================================

export default DropdownMenu;