'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. CONTEXT
// =============================================

interface TabsContextType {
  activeTab: string;
  setActiveTab: (value: string) => void;
  variant: 'default' | 'pills' | 'underline' | 'outline';
  size: 'sm' | 'default' | 'lg';
  orientation: 'horizontal' | 'vertical';
  fullWidth: boolean;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs component');
  }
  return context;
};

// =============================================
// 2. ROOT COMPONENT
// =============================================

export interface TabsProps {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: 'default' | 'pills' | 'underline' | 'outline';
  size?: 'sm' | 'default' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  fullWidth?: boolean;
  className?: string;
  [key: string]: any;
}

export const Tabs = ({
  children,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant = 'default',
  size = 'default',
  orientation = 'horizontal',
  fullWidth = false,
  className,
  ...props
}: TabsProps) => {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue || '');

  const isControlled = controlledValue !== undefined;
  const activeTab = isControlled ? controlledValue : uncontrolledValue;

  const setActiveTab = useCallback(
    (val: string) => {
      if (isControlled) {
        onValueChange?.(val);
      } else {
        setUncontrolledValue(val);
      }
    },
    [isControlled, onValueChange]
  );

  const contextValue = {
    activeTab,
    setActiveTab,
    variant,
    size,
    orientation,
    fullWidth,
  };

  const orientationStyles = {
    horizontal: 'flex flex-col',
    vertical: 'flex flex-row gap-6 items-start',
  };

  return (
    <TabsContext.Provider value={contextValue}>
      <div className={cn(orientationStyles[orientation], className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

// =============================================
// 3. LIST
// =============================================

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  [key: string]: any;
}

export const TabsList = ({ className, children, ...props }: TabsListProps) => {
  const { orientation, fullWidth, variant } = useTabs();

  const orientationStyles = {
    horizontal: 'flex flex-row items-center',
    vertical: 'flex flex-col items-stretch',
  };

  const variantStyles = {
    default: cn(
      'bg-card/40 dark:bg-black/30 backdrop-blur-2xl',
      'border border-white/20 dark:border-white/10',
      'shadow-xl shadow-black/5 p-1.5 rounded-2xl gap-1.5'
    ),
    pills: cn(
      'bg-card/30 dark:bg-black/30 backdrop-blur-2xl',
      'border border-white/20 dark:border-white/10',
      'shadow-xl shadow-black/5 p-1.5 rounded-full gap-1.5'
    ),
    underline: cn(
      'bg-transparent border-b border-white/15 dark:border-white/10',
      'p-0 gap-2 rounded-none'
    ),
    outline: cn(
      'bg-card/20 backdrop-blur-xl',
      'border border-white/25 dark:border-white/10',
      'p-1.5 rounded-2xl gap-1.5 shadow-sm'
    ),
  };

  const widthStyles = fullWidth ? 'w-full' : 'inline-flex';

  return (
    <div
      className={cn(
        'relative',
        orientationStyles[orientation],
        variantStyles[variant],
        widthStyles,
        className
      )}
      role="tablist"
      aria-orientation={orientation}
      {...props}
    >
      {children}
    </div>
  );
};

// =============================================
// 4. TRIGGER
// =============================================

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  className?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  glow?: boolean;
  [key: string]: any;
}

export const TabsTrigger = ({
  value,
  className,
  children,
  disabled = false,
  icon,
  glow = false,
  ...props
}: TabsTriggerProps) => {
  const { activeTab, setActiveTab, variant, size, orientation, fullWidth } = useTabs();
  const isActive = activeTab === value;

  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-xl',
    default: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-6 py-2.5 text-base rounded-2xl',
  };

  const pillSizeStyles = {
    sm: 'px-3.5 py-1.5 text-xs rounded-full',
    default: 'px-5 py-2 text-sm rounded-full',
    lg: 'px-7 py-2.5 text-base rounded-full',
  };

  // Base Trigger Styles
  const baseStyles = cn(
    'relative flex items-center justify-center gap-2 font-medium select-none',
    'transition-all duration-200 ease-out cursor-pointer',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
  );

  // Variant active/inactive styling
  const variantStyles = {
    default: {
      active: cn(
        'bg-white/40 dark:bg-white/15 text-foreground font-semibold',
        'backdrop-blur-2xl shadow-md shadow-black/5',
        'border border-white/40 dark:border-white/20',
        glow && 'shadow-[0_0_15px_rgba(var(--primary-rgb),0.2)]'
      ),
      inactive: cn(
        'text-muted-foreground/80 border border-transparent',
        'hover:text-foreground hover:bg-white/20 dark:hover:bg-white/10 hover:backdrop-blur-md'
      ),
    },
    pills: {
      active: cn(
        'bg-primary text-primary-foreground font-semibold',
        'shadow-lg shadow-primary/25 backdrop-blur-xl border border-primary/40',
        glow && 'shadow-[0_0_20px_rgba(var(--primary-rgb),0.4)]'
      ),
      inactive: cn(
        'text-muted-foreground/80 border border-transparent',
        'hover:text-foreground hover:bg-white/20 dark:hover:bg-white/10 hover:backdrop-blur-md'
      ),
    },
    underline: {
      active: 'text-primary font-semibold',
      inactive: 'text-muted-foreground/80 hover:text-foreground',
    },
    outline: {
      active: cn(
        'bg-card/70 border border-primary/50 text-primary font-semibold',
        'shadow-md shadow-primary/10 backdrop-blur-2xl',
        glow && 'shadow-[0_0_15px_rgba(var(--primary-rgb),0.2)]'
      ),
      inactive: cn(
        'border border-transparent text-muted-foreground/80',
        'hover:text-foreground hover:bg-white/15 dark:hover:bg-white/10'
      ),
    },
  };

  // Orientation styles
  const orientationStyles = {
    horizontal: 'items-center justify-center',
    vertical: 'w-full justify-start',
  };

  const widthStyles = fullWidth ? 'flex-1' : '';

  // Active Underline Indicator Glow
  const underlineIndicator = variant === 'underline' && isActive && (
    <span
      className={cn(
        'absolute -bottom-px left-0 right-0 h-0.5 rounded-full bg-primary',
        'shadow-[0_0_8px_rgba(var(--primary-rgb),0.8)]',
        'animate-in fade-in-0 zoom-in-95 duration-200'
      )}
    />
  );

  return (
    <button
      className={cn(
        baseStyles,
        orientationStyles[orientation],
        variant === 'pills' ? pillSizeStyles[size] : sizeStyles[size],
        isActive ? variantStyles[variant].active : variantStyles[variant].inactive,
        widthStyles,
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
        className
      )}
      onClick={() => !disabled && setActiveTab(value)}
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0 text-current">{icon}</span>}
      <span className="truncate">{children}</span>
      {underlineIndicator}
    </button>
  );
};

// =============================================
// 5. CONTENT
// =============================================

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  className?: string;
  forceMount?: boolean;
  glassContainer?: boolean;
  [key: string]: any;
}

export const TabsContent = ({
  value,
  className,
  children,
  forceMount = false,
  glassContainer = false,
  ...props
}: TabsContentProps) => {
  const { activeTab } = useTabs();
  const isActive = activeTab === value;

  if (!forceMount && !isActive) return null;

  return (
    <div
      className={cn(
        'mt-4 outline-none',
        'animate-in fade-in-0 zoom-in-95 duration-200 ease-out',
        glassContainer &&
        cn(
          'p-6 rounded-2xl',
          'bg-card/40 dark:bg-black/20 backdrop-blur-2xl',
          'border border-white/20 dark:border-white/10',
          'shadow-2xl shadow-black/10'
        ),
        !forceMount && !isActive && 'hidden',
        className
      )}
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  );
};

// =============================================
// 6. SUB-COMPONENTS
// =============================================

export interface TabsHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  [key: string]: any;
}

export const TabsHeader = ({ className, children, ...props }: TabsHeaderProps) => {
  return (
    <div
      className={cn('flex items-center justify-between gap-4 flex-wrap pb-2', className)}
      {...props}
    >
      {children}
    </div>
  );
};

export interface TabsActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  [key: string]: any;
}

export const TabsActions = ({ className, children, ...props }: TabsActionsProps) => {
  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      {children}
    </div>
  );
};

// =============================================
// 7. SCROLLABLE TABS
// =============================================

export interface TabsScrollableProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  [key: string]: any;
}

export const TabsScrollable = ({ className, children, ...props }: TabsScrollableProps) => {
  return (
    <div className="relative w-full overflow-hidden">
      <div
        className={cn(
          'flex overflow-x-auto py-1 px-1',
          'scrollbar-none snap-x snap-mandatory',
          'scroll-smooth',
          className
        )}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

// =============================================
// 8. EXPORTS
// =============================================

export default Tabs;