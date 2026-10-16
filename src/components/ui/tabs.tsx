'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from 'react';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. CONTEXT
// =============================================

type TabsVariant = 'default' | 'pills' | 'underline' | 'outline';
type TabsSize = 'sm' | 'default' | 'lg';
type TabsOrientation = 'horizontal' | 'vertical';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (value: string) => void;
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
  fullWidth: boolean;
  idPrefix: string;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabs = (): TabsContextType => {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error('Tabs components must be used within a Tabs component');
  }

  return context;
};

/**
 * Generates matching, deterministic IDs for a tab and its panel.
 * The same value always produces the same suffix within one Tabs root.
 */
const getTabIdSuffix = (value: string): string =>
  encodeURIComponent(value);

const getTabId = (idPrefix: string, value: string): string =>
  `${idPrefix}-tab-${getTabIdSuffix(value)}`;

const getPanelId = (idPrefix: string, value: string): string =>
  `${idPrefix}-panel-${getTabIdSuffix(value)}`;

// =============================================
// 2. ROOT COMPONENT
// =============================================

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  orientation?: TabsOrientation;
  fullWidth?: boolean;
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
  const generatedId = useId();
  const idPrefix = `tabs-${generatedId.replace(/:/g, '')}`;

  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? ''
  );

  const isControlled = controlledValue !== undefined;
  const activeTab = isControlled ? controlledValue : uncontrolledValue;

  const setActiveTab = useCallback(
    (nextValue: string) => {
      if (nextValue === activeTab) {
        return;
      }

      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }

      onValueChange?.(nextValue);
    },
    [activeTab, isControlled, onValueChange]
  );

  const contextValue = useMemo<TabsContextType>(
    () => ({
      activeTab,
      setActiveTab,
      variant,
      size,
      orientation,
      fullWidth,
      idPrefix,
    }),
    [
      activeTab,
      setActiveTab,
      variant,
      size,
      orientation,
      fullWidth,
      idPrefix,
    ]
  );

  const orientationStyles: Record<TabsOrientation, string> = {
    horizontal: 'flex flex-col',
    vertical: 'flex flex-row items-start gap-6',
  };

  return (
    <TabsContext.Provider value={contextValue}>
      <div
        {...props}
        className={cn(orientationStyles[orientation], className)}
        data-orientation={orientation}
        data-variant={variant}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
};

// =============================================
// 3. TABS LIST
// =============================================

export interface TabsListProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsList = ({
  className,
  children,
  ...props
}: TabsListProps) => {
  const { orientation, fullWidth, variant } = useTabs();

  const orientationStyles: Record<TabsOrientation, string> = {
    horizontal: 'flex flex-row items-center',
    vertical: 'flex flex-col items-stretch',
  };

  const variantStyles: Record<TabsVariant, string> = {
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
      {...props}
      className={cn(
        'relative',
        orientationStyles[orientation],
        variantStyles[variant],
        widthStyles,
        className
      )}
      role="tablist"
      aria-orientation={orientation}
      data-orientation={orientation}
      data-variant={variant}
    >
      {children}
    </div>
  );
};

// =============================================
// 4. TABS TRIGGER
// =============================================

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  icon?: React.ReactNode;
  glow?: boolean;
}

export const TabsTrigger = ({
  value,
  className,
  children,
  disabled = false,
  icon,
  glow = false,
  onClick,
  onKeyDown,
  type = 'button',
  ...props
}: TabsTriggerProps) => {
  const {
    activeTab,
    setActiveTab,
    variant,
    size,
    orientation,
    fullWidth,
    idPrefix,
  } = useTabs();

  const isActive = activeTab === value;

  const triggerId = getTabId(idPrefix, value);
  const panelId = getPanelId(idPrefix, value);

  // ---------------------------------------------
  // Size styles
  // ---------------------------------------------

  const sizeStyles: Record<TabsSize, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-xl',
    default: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-6 py-2.5 text-base rounded-2xl',
  };

  const pillSizeStyles: Record<TabsSize, string> = {
    sm: 'px-3.5 py-1.5 text-xs rounded-full',
    default: 'px-5 py-2 text-sm rounded-full',
    lg: 'px-7 py-2.5 text-base rounded-full',
  };

  // ---------------------------------------------
  // Base styles
  // ---------------------------------------------

  const baseStyles = cn(
    'relative flex items-center justify-center gap-2',
    'font-medium select-none',
    'transition-all duration-200 ease-out',
    'focus-visible:outline-none',
    'focus-visible:ring-2 focus-visible:ring-primary/40',
    'disabled:opacity-40 disabled:cursor-not-allowed'
  );

  // ---------------------------------------------
  // Variant styles
  // ---------------------------------------------

  const variantStyles: Record<
    TabsVariant,
    { active: string; inactive: string }
  > = {
    default: {
      active: cn(
        'bg-white/40 dark:bg-white/15',
        'text-foreground font-semibold',
        'backdrop-blur-2xl shadow-md shadow-black/5',
        'border border-white/40 dark:border-white/20',
        glow &&
          'shadow-[0_0_15px_rgba(var(--primary-rgb),0.2)]'
      ),

      inactive: cn(
        'text-muted-foreground/80',
        'border border-transparent',
        'hover:text-foreground',
        'hover:bg-white/20 dark:hover:bg-white/10',
        'hover:backdrop-blur-md'
      ),
    },

    pills: {
      active: cn(
        'bg-primary text-primary-foreground font-semibold',
        'shadow-lg shadow-primary/25 backdrop-blur-xl',
        'border border-primary/40',
        glow &&
          'shadow-[0_0_20px_rgba(var(--primary-rgb),0.4)]'
      ),

      inactive: cn(
        'text-muted-foreground/80',
        'border border-transparent',
        'hover:text-foreground',
        'hover:bg-white/20 dark:hover:bg-white/10',
        'hover:backdrop-blur-md'
      ),
    },

    underline: {
      active: 'text-primary font-semibold',

      inactive: cn(
        'text-muted-foreground/80',
        'hover:text-foreground'
      ),
    },

    outline: {
      active: cn(
        'bg-card/70 border border-primary/50',
        'text-primary font-semibold',
        'shadow-md shadow-primary/10 backdrop-blur-2xl',
        glow &&
          'shadow-[0_0_15px_rgba(var(--primary-rgb),0.2)]'
      ),

      inactive: cn(
        'border border-transparent',
        'text-muted-foreground/80',
        'hover:text-foreground',
        'hover:bg-white/15 dark:hover:bg-white/10'
      ),
    },
  };

  // ---------------------------------------------
  // Orientation and width
  // ---------------------------------------------

  const orientationStyles: Record<TabsOrientation, string> = {
    horizontal: 'items-center justify-center',
    vertical: 'w-full justify-start',
  };

  const widthStyles = fullWidth ? 'flex-1' : '';

  // ---------------------------------------------
  // Keyboard navigation
  // ---------------------------------------------

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    const isHorizontal = orientation === 'horizontal';

    const previousKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
    const nextKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';

    const isNavigationKey =
      event.key === previousKey ||
      event.key === nextKey ||
      event.key === 'Home' ||
      event.key === 'End';

    if (!isNavigationKey) {
      return;
    }

    const currentList = event.currentTarget.closest('[role="tablist"]');

    if (!currentList) {
      return;
    }

    const tabs = Array.from(
      currentList.querySelectorAll<HTMLButtonElement>(
        'button[role="tab"]:not(:disabled)'
      )
    );

    if (tabs.length === 0) {
      return;
    }

    const currentIndex = tabs.indexOf(event.currentTarget);

    if (currentIndex === -1) {
      return;
    }

    event.preventDefault();

    let nextIndex = currentIndex;

    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else if (event.key === nextKey) {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === previousKey) {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    }

    const nextTab = tabs[nextIndex];

    if (nextTab) {
      nextTab.focus();
      nextTab.click();
    }
  };

  // ---------------------------------------------
  // Underline indicator
  // ---------------------------------------------

  const underlineIndicator =
    variant === 'underline' && isActive ? (
      <span
        aria-hidden="true"
        className={cn(
          'absolute -bottom-px left-0 right-0',
          'h-0.5 rounded-full bg-primary',
          'shadow-[0_0_8px_rgba(var(--primary-rgb),0.8)]',
          'animate-in fade-in-0 zoom-in-95 duration-200'
        )}
      />
    ) : null;

  // ---------------------------------------------
  // Render
  // ---------------------------------------------

  return (
    <button
      {...props}
      type={type}
      className={cn(
        baseStyles,
        orientationStyles[orientation],
        variant === 'pills'
          ? pillSizeStyles[size]
          : sizeStyles[size],
        isActive
          ? variantStyles[variant].active
          : variantStyles[variant].inactive,
        widthStyles,
        className
      )}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented && !disabled) {
          setActiveTab(value);
        }
      }}
      onKeyDown={handleKeyDown}
      role="tab"
      id={triggerId}
      aria-selected={isActive}
      aria-controls={panelId}
      aria-disabled={disabled || undefined}
      tabIndex={isActive && !disabled ? 0 : -1}
      disabled={disabled}
      data-state={isActive ? 'active' : 'inactive'}
      data-value={value}
    >
      {icon && (
        <span className="flex-shrink-0 text-current" aria-hidden="true">
          {icon}
        </span>
      )}

      <span className="truncate">{children}</span>

      {underlineIndicator}
    </button>
  );
};

// =============================================
// 5. TABS CONTENT
// =============================================

export interface TabsContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  forceMount?: boolean;
  glassContainer?: boolean;
}

export const TabsContent = ({
  value,
  className,
  children,
  forceMount = false,
  glassContainer = false,
  ...props
}: TabsContentProps) => {
  const { activeTab, idPrefix } = useTabs();

  const isActive = activeTab === value;

  const triggerId = getTabId(idPrefix, value);
  const panelId = getPanelId(idPrefix, value);

  // Unmount inactive panels unless forceMount is requested.
  if (!forceMount && !isActive) {
    return null;
  }

  return (
    <div
      {...props}
      className={cn(
        'mt-4 outline-none',
        isActive &&
          'animate-in fade-in-0 zoom-in-95 duration-200 ease-out',
        glassContainer &&
          cn(
            'p-6 rounded-2xl',
            'bg-card/40 dark:bg-black/20',
            'backdrop-blur-2xl',
            'border border-white/20 dark:border-white/10',
            'shadow-2xl shadow-black/10'
          ),
        className
      )}
      role="tabpanel"
      id={panelId}
      aria-labelledby={triggerId}
      aria-hidden={!isActive}
      tabIndex={isActive ? 0 : -1}
      hidden={!isActive}
      data-state={isActive ? 'active' : 'inactive'}
    >
      {children}
    </div>
  );
};

// =============================================
// 6. TABS HEADER
// =============================================

export interface TabsHeaderProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsHeader = ({
  className,
  children,
  ...props
}: TabsHeaderProps) => {
  return (
    <div
      {...props}
      className={cn(
        'flex items-center justify-between',
        'gap-4 flex-wrap pb-2',
        className
      )}
    >
      {children}
    </div>
  );
};

// =============================================
// 7. TABS ACTIONS
// =============================================

export interface TabsActionsProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsActions = ({
  className,
  children,
  ...props
}: TabsActionsProps) => {
  return (
    <div
      {...props}
      className={cn('flex items-center gap-2', className)}
    >
      {children}
    </div>
  );
};

// =============================================
// 8. SCROLLABLE TABS
// =============================================

export interface TabsScrollableProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsScrollable = ({
  className,
  children,
  style,
  ...props
}: TabsScrollableProps) => {
  return (
    <div className="relative w-full min-w-0 overflow-hidden">
      <div
        {...props}
        className={cn(
          'flex min-w-0 overflow-x-auto py-1 px-1',
          'scrollbar-none snap-x snap-mandatory',
          'scroll-smooth',
          className
        )}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// =============================================
// 9. EXPORTS
// =============================================

export default Tabs;
