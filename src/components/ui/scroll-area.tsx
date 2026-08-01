// components/ui/scroll-area.tsx

'use client';

import * as React from 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { cn } from '@/lib/utils/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

// =============================================
// VARIANT CONFIGURATION
// =============================================

const scrollBarVariants = cva(
  'flex touch-none select-none transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-muted/30 hover:bg-muted/50',
        primary: 'bg-primary/20 hover:bg-primary/30',
        subtle: 'bg-border/20 hover:bg-border/40',
        ghost: 'bg-transparent hover:bg-muted/20',
        gradient: 'bg-gradient-to-b from-primary/10 via-primary/20 to-primary/10',
        gradientHorizontal: 'bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10',
      },
      size: {
        default: 'w-2.5',
        sm: 'w-1.5',
        lg: 'w-3',
        xl: 'w-4',
      },
      rounded: {
        default: 'rounded-full',
        sm: 'rounded-sm',
        lg: 'rounded-lg',
        none: 'rounded-none',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'default',
    },
  }
);

// =============================================
// TYPES
// =============================================

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>,
  VariantProps<typeof scrollBarVariants> {
  /** Content to render inside the scroll area */
  children: React.ReactNode;
  /** Maximum height of the scroll area */
  maxHeight?: string | number;
  /** Maximum width of the scroll area */
  maxWidth?: string | number;
  /** Whether to show scroll buttons */
  showScrollButtons?: boolean;
  /** Whether to auto-hide scrollbar */
  autoHide?: boolean;
  /** Custom class for viewport */
  viewportClassName?: string;
  /** Custom class for scrollbar */
  scrollbarClassName?: string;
  /** Custom class for thumb */
  thumbClassName?: string;
  /** Custom class for corner */
  cornerClassName?: string;
  /** Whether to show gradient overlays */
  showGradients?: boolean;
}

export interface ScrollBarProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  VariantProps<typeof scrollBarVariants> {
  /** Custom class for the scrollbar */
  className?: string;
  /** Custom class for the thumb */
  thumbClassName?: string;
  /** Whether to show scroll buttons */
  showButtons?: boolean;
  /** Show/hide scrollbar */
  forceVisible?: boolean;
}

// =============================================
// SCROLL BUTTONS
// =============================================

interface ScrollButtonsProps {
  orientation?: 'vertical' | 'horizontal';
  onScroll: (direction: 'up' | 'down' | 'left' | 'right') => void;
  className?: string;
  variant?: 'default' | 'primary' | 'subtle' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
}

function ScrollButtons({
  orientation = 'vertical',
  onScroll,
  className,
  variant = 'default',
  size = 'default',
}: ScrollButtonsProps) {
  const buttonSize = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const iconSize = size === 'sm' ? 'h-2.5 w-2.5' : size === 'lg' ? 'h-4 w-4' : 'h-3 w-3';

  const bgColor = variant === 'primary'
    ? 'bg-primary/20 hover:bg-primary/30'
    : variant === 'subtle'
      ? 'bg-border/20 hover:bg-border/40'
      : 'bg-muted/30 hover:bg-muted/50';

  if (orientation === 'vertical') {
    return (
      <div className={cn('flex flex-col gap-0.5 p-0.5', className)}>
        <button
          onClick={() => onScroll('up')}
          className={cn(
            'rounded-full transition-colors flex items-center justify-center',
            buttonSize,
            bgColor
          )}
          aria-label="Scroll up"
        >
          <ChevronUp className={cn('text-muted-foreground', iconSize)} />
        </button>
        <button
          onClick={() => onScroll('down')}
          className={cn(
            'rounded-full transition-colors flex items-center justify-center',
            buttonSize,
            bgColor
          )}
          aria-label="Scroll down"
        >
          <ChevronDown className={cn('text-muted-foreground', iconSize)} />
        </button>
      </div>
    );
  }

  return (
    <div className={cn('flex gap-0.5 p-0.5', className)}>
      <button
        onClick={() => onScroll('left')}
        className={cn(
          'rounded-full transition-colors flex items-center justify-center',
          buttonSize,
          bgColor
        )}
        aria-label="Scroll left"
      >
        <ChevronLeft className={cn('text-muted-foreground', iconSize)} />
      </button>
      <button
        onClick={() => onScroll('right')}
        className={cn(
          'rounded-full transition-colors flex items-center justify-center',
          buttonSize,
          bgColor
        )}
        aria-label="Scroll right"
      >
        <ChevronRight className={cn('text-muted-foreground', iconSize)} />
      </button>
    </div>
  );
}

// =============================================
// SCROLL BAR
// =============================================

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  ScrollBarProps
>(
  (
    {
      className,
      orientation = 'vertical',
      variant = 'default',
      size = 'default',
      rounded = 'default',
      thumbClassName,
      showButtons = false,
      forceVisible = false,
      ...props
    },
    ref
  ) => (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      ref={ref}
      orientation={orientation}
      className={cn(
        'flex touch-none select-none transition-all duration-200',
        orientation === 'vertical' &&
        'h-full w-2.5 border-l border-l-transparent p-[1px]',
        orientation === 'horizontal' &&
        'h-2.5 flex-col border-t border-t-transparent p-[1px]',
        forceVisible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 data-[state=visible]:opacity-100',
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        className={cn(
          'relative flex-1 rounded-full bg-border transition-colors duration-200 hover:bg-muted-foreground/30',
          variant === 'primary' && 'bg-primary/30 hover:bg-primary/50',
          variant === 'subtle' && 'bg-border/30 hover:bg-border/50',
          variant === 'ghost' && 'bg-transparent hover:bg-muted/20',
          variant === 'gradient' && 'bg-gradient-to-b from-primary/20 via-primary/30 to-primary/20',
          variant === 'gradientHorizontal' && 'bg-gradient-to-r from-primary/20 via-primary/30 to-primary/20',
          scrollBarVariants({ size, rounded }),
          thumbClassName
        )}
      />
      {showButtons && (
        <ScrollButtons
          orientation={orientation}
          onScroll={() => { }}
          className="mt-0.5"
          variant={variant === 'primary' ? 'primary' : variant === 'subtle' ? 'subtle' : 'default'}
          size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
        />
      )}
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
);

ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;

// =============================================
// MAIN COMPONENT
// =============================================

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  ScrollAreaProps
>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      rounded = 'default',
      children,
      maxHeight,
      maxWidth,
      showScrollButtons = false,
      autoHide = true,
      viewportClassName,
      scrollbarClassName,
      thumbClassName,
      cornerClassName,
      showGradients = true,
      ...props
    },
    ref
  ) => {
    const [isHovered, setIsHovered] = React.useState(false);
    const [showTopGradient, setShowTopGradient] = React.useState(false);
    const [showBottomGradient, setShowBottomGradient] = React.useState(false);
    const viewportRef = React.useRef<HTMLDivElement>(null);

    // Handle scroll events for gradient visibility
    const handleScroll = React.useCallback(() => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const { scrollTop, scrollHeight, clientHeight } = viewport;
      setShowTopGradient(scrollTop > 0);
      setShowBottomGradient(scrollTop + clientHeight < scrollHeight - 1);
    }, []);

    // Handle scroll button clicks
    const handleScrollButton = (direction: 'up' | 'down' | 'left' | 'right') => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const scrollAmount = 100;
      switch (direction) {
        case 'up':
          viewport.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
          break;
        case 'down':
          viewport.scrollBy({ top: scrollAmount, behavior: 'smooth' });
          break;
        case 'left':
          viewport.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
          break;
        case 'right':
          viewport.scrollBy({ left: scrollAmount, behavior: 'smooth' });
          break;
      }
    };

    // Auto-hide scrollbar after inactivity
    React.useEffect(() => {
      if (!autoHide) return;

      let timeout: NodeJS.Timeout;
      const viewport = viewportRef.current;
      if (!viewport) return;

      const handleScrollStart = () => {
        clearTimeout(timeout);
        // Scrollbar will show via CSS
        timeout = setTimeout(() => {
          // Scrollbar will hide via CSS
        }, 1500);
      };

      viewport.addEventListener('scroll', handleScrollStart);
      viewport.addEventListener('scroll', handleScroll);

      return () => {
        viewport.removeEventListener('scroll', handleScrollStart);
        viewport.removeEventListener('scroll', handleScroll);
        clearTimeout(timeout);
      };
    }, [autoHide, handleScroll]);

    return (
      <ScrollAreaPrimitive.Root
        ref={ref}
        className={cn(
          'relative overflow-hidden group',
          maxHeight && `max-h-[${typeof maxHeight === 'number' ? maxHeight + 'px' : maxHeight}]`,
          maxWidth && `max-w-[${typeof maxWidth === 'number' ? maxWidth + 'px' : maxWidth}]`,
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        {/* Gradient Top Fade */}
        {showGradients && (
          <div
            className={cn(
              'absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-background to-transparent pointer-events-none z-10 transition-opacity duration-300',
              showTopGradient ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}

        {/* Gradient Bottom Fade */}
        {showGradients && (
          <div
            className={cn(
              'absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none z-10 transition-opacity duration-300',
              showBottomGradient ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}

        <ScrollAreaPrimitive.Viewport
          ref={viewportRef}
          className={cn(
            'h-full w-full rounded-[inherit]',
            'scroll-smooth',
            // Custom scrollbar styling for Webkit browsers
            '[&::-webkit-scrollbar]:w-2',
            '[&::-webkit-scrollbar-track]:bg-transparent',
            '[&::-webkit-scrollbar-thumb]:rounded-full',
            '[&::-webkit-scrollbar-thumb]:bg-muted-foreground/20',
            '[&::-webkit-scrollbar-thumb]:hover:bg-muted-foreground/30',
            viewportClassName
          )}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>

        {/* Custom Scrollbar - Vertical */}
        <ScrollBar
          orientation="vertical"
          variant={variant}
          size={size}
          rounded={rounded}
          className={scrollbarClassName}
          thumbClassName={thumbClassName}
          showButtons={showScrollButtons}
          forceVisible={isHovered}
        />

        {/* Custom Scrollbar - Horizontal */}
        <ScrollBar
          orientation="horizontal"
          variant={variant}
          size={size}
          rounded={rounded}
          className={scrollbarClassName}
          thumbClassName={thumbClassName}
          showButtons={showScrollButtons}
          forceVisible={isHovered}
        />

        <ScrollAreaPrimitive.Corner className={cn('bg-transparent', cornerClassName)} />

        {/* Scroll Buttons (Outside) */}
        {showScrollButtons && (
          <div className="absolute bottom-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <ScrollButtons
              orientation="vertical"
              onScroll={handleScrollButton}
              variant={variant === 'primary' ? 'primary' : variant === 'subtle' ? 'subtle' : 'default'}
              size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
            />
          </div>
        )}
      </ScrollAreaPrimitive.Root>
    );
  }
);

ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;

// =============================================
// EXPORTS
// =============================================

export { ScrollArea, ScrollBar, scrollBarVariants };
export default ScrollArea;