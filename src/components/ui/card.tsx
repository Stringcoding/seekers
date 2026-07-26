'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'outline' | 'ghost' | 'premium';
  padding?: 'none' | 'sm' | 'default' | 'lg' | 'xl';
  hover?: boolean;
  animate?: boolean;
  glow?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({
    className,
    children,
    variant = 'glass',
    padding = 'default',
    hover = false,
    animate = false,
    glow = false,
    ...props
  }, ref) => {
    // Glassmorphism Variant Styles
    const variantStyles = {
      glass: 'bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl shadow-black/5',
      default: 'bg-card/70 backdrop-blur-md border border-border/50 shadow-md',
      outline: 'bg-background/20 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-sm',
      ghost: 'bg-transparent border-0 shadow-none hover:bg-white/5 dark:hover:bg-white/5 backdrop-blur-none',
      premium: 'bg-gradient-to-br from-primary/15 via-card/50 to-background/30 backdrop-blur-2xl border border-primary/30 shadow-xl shadow-primary/5',
    };

    // Responsive Padding Configurations
    const paddingStyles = {
      none: 'p-0',
      sm: 'p-3 sm:p-4',
      default: 'p-5 sm:p-6',
      lg: 'p-6 sm:p-8',
      xl: 'p-8 sm:p-10',
    };

    // Smooth Ambient Hover Micro-interactions
    const hoverStyles = hover
      ? 'hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 hover:bg-card/60 transition-all duration-300 ease-out'
      : '';

    // Entrance Animation
    const animateStyles = animate
      ? 'animate-in fade-in-50 slide-in-from-bottom-3 duration-300 ease-out'
      : '';

    // Radial Gradient Ambient Glow Effect
    const glowStyles = glow
      ? 'relative before:absolute before:-inset-px before:rounded-[inherit] before:bg-gradient-to-r before:from-primary/20 before:via-transparent before:to-primary/10 before:-z-10'
      : '';

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-3xl relative overflow-hidden transition-all',
          variantStyles[variant],
          paddingStyles[padding],
          hoverStyles,
          animateStyles,
          glowStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card Header
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  divider?: boolean;
}

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, divider = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col space-y-1.5',
          divider && 'border-b border-white/10 dark:border-white/5 pb-4 mb-4',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardHeader.displayName = 'CardHeader';

// Card Title
export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  gradient?: boolean;
}

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, as: Component = 'h3', gradient = false, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(
          'font-bold tracking-tight text-foreground',
          gradient && 'bg-gradient-to-r from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent',
          Component === 'h1' && 'text-3xl sm:text-4xl',
          Component === 'h2' && 'text-2xl sm:text-3xl',
          Component === 'h3' && 'text-xl sm:text-2xl',
          Component === 'h4' && 'text-lg sm:text-xl',
          Component === 'h5' && 'text-base sm:text-lg',
          Component === 'h6' && 'text-sm sm:text-base',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
CardTitle.displayName = 'CardTitle';

// Card Description
export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn('text-xs sm:text-sm text-muted-foreground leading-relaxed', className)}
      {...props}
    >
      {children}
    </p>
  );
});
CardDescription.displayName = 'CardDescription';

// Card Content
export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  noPadding?: boolean;
}

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, noPadding = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(!noPadding && 'pt-2', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardContent.displayName = 'CardContent';

// Card Footer
export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  divider?: boolean;
}

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, divider = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center gap-3 mt-4',
          divider && 'border-t border-white/10 dark:border-white/5 pt-4',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardFooter.displayName = 'CardFooter';

// Card Interactive
export interface CardInteractiveProps extends CardProps {
  onClick?: (e: any) => void;
  selected?: boolean;
  disabled?: boolean;
}

export const CardInteractive = React.forwardRef<HTMLDivElement, CardInteractiveProps>(
  ({
    className,
    children,
    onClick,
    selected = false,
    disabled = false,
    variant = 'glass',
    ...props
  }, ref) => {
    return (
      <Card
        ref={ref}
        variant={selected ? 'premium' : variant}
        hover={!disabled}
        glow={selected}
        className={cn(
          'cursor-pointer active:scale-[0.98] transition-all duration-200 select-none',
          selected && 'border-primary/60 shadow-lg shadow-primary/10 ring-1 ring-primary/30',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none grayscale',
          className
        )}
        onClick={!disabled ? onClick : undefined}
        {...props}
      >
        {children}
      </Card>
    );
  }
);
CardInteractive.displayName = 'CardInteractive';

// Card Image
export interface CardImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  aspectRatio?: 'auto' | 'square' | 'video' | 'portrait';
  overlay?: boolean;
}

export const CardImage = React.forwardRef<HTMLImageElement, CardImageProps>(
  ({ className, aspectRatio = 'video', overlay = true, alt = '', ...props }, ref) => {
    const aspectStyles = {
      auto: 'aspect-auto',
      square: 'aspect-square',
      video: 'aspect-video',
      portrait: 'aspect-[3/4]',
    };

    return (
      <div className="relative overflow-hidden rounded-t-3xl -mx-5 -mt-5 mb-4 sm:-mx-6 sm:-mt-6">
        <img
          ref={ref}
          alt={alt}
          className={cn(
            'w-full object-cover transition-transform duration-500 hover:scale-105',
            aspectStyles[aspectRatio],
            className
          )}
          {...props}
        />
        {overlay && (
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent pointer-events-none" />
        )}
      </div>
    );
  }
);
CardImage.displayName = 'CardImage';

export default Card;