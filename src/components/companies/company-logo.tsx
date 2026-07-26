'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Building2,
  Building,
  Factory,
  Cpu,
  Database,
  Cloud,
  Code,
  Brain,
  Sparkles,
  Shield,
  CheckCircle,
  Award,
  Crown,
  Medal,
  Trophy,
  Star,
  Zap,
  Rocket,
  Globe,
  Link as LinkIcon,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/skeleton';

// =============================================
// TYPES
// =============================================

export interface CompanyLogoProps {
  name: string;
  logoUrl?: string | null;
  className?: string;
  size?: 'xs' | 'sm' | 'default' | 'lg' | 'xl' | '2xl' | '3xl';
  variant?: 'default' | 'rounded' | 'circle' | 'square';
  bordered?: boolean;
  shadow?: boolean;
  grayscale?: boolean;
  hoverEffect?: boolean;
  fallbackIcon?: React.ReactNode;
  showBadge?: boolean;
  badgeType?: 'verified' | 'featured' | 'hiring' | 'none';
  badgePosition?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
  isLoading?: boolean;
  onClick?: () => void;
  onError?: () => void;
  priority?: boolean;
  quality?: number;
  width?: number;
  height?: number;
  alt?: string;
}

export interface CompanyLogoWithTooltipProps extends CompanyLogoProps {
  tooltip?: string;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

export interface CompanyLogoGroupProps {
  companies: Array<{
    name: string;
    logoUrl?: string | null;
    logo_url?: string | null;
    slug?: string;
    id?: string;
    [key: string]: any;
  }>;
  className?: string;
  size?: CompanyLogoProps['size'];
  max?: number;
  spacing?: 'sm' | 'default' | 'lg';
  showTooltips?: boolean;
  onCompanyClick?: (slug: string) => void;
}

// =============================================
// CONSTANTS
// =============================================

// Company logo color palette optimized for glassmorphism
const getCompanyColor = (name: string) => {
  const colors = [
    'from-blue-500/20 via-indigo-500/15 to-purple-500/20 border-blue-500/30 text-blue-400',
    'from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border-emerald-500/30 text-emerald-400',
    'from-purple-500/20 via-fuchsia-500/15 to-pink-500/20 border-purple-500/30 text-purple-400',
    'from-amber-500/20 via-orange-500/15 to-yellow-500/20 border-amber-500/30 text-amber-400',
    'from-rose-500/20 via-pink-500/15 to-red-500/20 border-rose-500/30 text-rose-400',
    'from-cyan-500/20 via-blue-500/15 to-teal-500/20 border-cyan-500/30 text-cyan-400',
    'from-indigo-500/20 via-purple-500/15 to-blue-500/20 border-indigo-500/30 text-indigo-400',
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// Get initials from company name
const getInitials = (name: string, max: number = 2) => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, max);
};

// Size mappings
const sizeMap = {
  xs: { container: 'w-6 h-6', icon: 'h-3 w-3', text: 'text-[8px]', badge: 'h-2.5 w-2.5' },
  sm: { container: 'w-8 h-8', icon: 'h-4 w-4', text: 'text-[10px]', badge: 'h-3 w-3' },
  default: { container: 'w-10 h-10', icon: 'h-5 w-5', text: 'text-sm', badge: 'h-3.5 w-3.5' },
  lg: { container: 'w-12 h-12', icon: 'h-6 w-6', text: 'text-base', badge: 'h-4 w-4' },
  xl: { container: 'w-16 h-16', icon: 'h-8 w-8', text: 'text-xl', badge: 'h-5 w-5' },
  '2xl': { container: 'w-20 h-20', icon: 'h-10 w-10', text: 'text-2xl', badge: 'h-6 w-6' },
  '3xl': { container: 'w-24 h-24', icon: 'h-12 w-12', text: 'text-3xl', badge: 'h-7 w-7' },
};

// Badge styles aligned with glassmorphism
const badgeStyles = {
  verified: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-xl',
  featured: 'bg-amber-500/20 text-amber-300 border border-amber-500/30 backdrop-blur-xl',
  hiring: 'bg-primary/20 text-primary border border-primary/30 backdrop-blur-xl animate-pulse',
};

const variantClasses = {
  default: 'rounded-xl',
  rounded: 'rounded-2xl',
  circle: 'rounded-full',
  square: 'rounded-none',
};

const badgePositionClasses = {
  'top-right': '-top-1 -right-1',
  'bottom-right': '-bottom-1 -right-1',
  'top-left': '-top-1 -left-1',
  'bottom-left': '-bottom-1 -left-1',
};

// =============================================
// 1. COMPANY LOGO COMPONENT
// =============================================

export const CompanyLogo = ({
  name,
  logoUrl,
  className,
  size = 'default',
  variant = 'rounded',
  bordered = true,
  shadow = true,
  grayscale = false,
  hoverEffect = true,
  fallbackIcon,
  showBadge = false,
  badgeType = 'verified',
  badgePosition = 'top-right',
  isLoading = false,
  onClick,
  onError,
  priority = false,
  quality = 75,
  width,
  height,
  alt,
}: CompanyLogoProps) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setIsLoaded(false);
  }, [logoUrl]);

  const sizeClasses = sizeMap[size];
  const colorClasses = getCompanyColor(name);

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  if (isLoading) {
    return (
      <Skeleton
        className={cn(
          sizeClasses.container,
          variantClasses[variant],
          'bg-white/10 backdrop-blur-2xl',
          className
        )}
      />
    );
  }

  const renderFallback = () => {
    if (fallbackIcon) {
      return fallbackIcon;
    }

    const initials = getInitials(name);

    return (
      <div className="flex items-center justify-center w-full h-full">
        <span className={cn(
          'font-extrabold font-heading tracking-tight drop-shadow-md',
          sizeClasses.text,
          colorClasses.split(' ').pop()
        )}>
          {initials}
        </span>
      </div>
    );
  };

  const renderLogo = () => {
    if (logoUrl && !hasError) {
      return (
        <div className="relative w-full h-full p-1.5 flex items-center justify-center">
          <img
            src={logoUrl}
            alt={alt || `${name} logo`}
            className={cn(
              'w-full h-full object-contain transition-all duration-300',
              grayscale && 'grayscale',
              !isLoaded && 'opacity-0',
              isLoaded && 'opacity-100'
            )}
            onLoad={handleLoad}
            onError={handleError}
          />
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-pulse bg-white/20 rounded-xl w-3/4 h-3/4" />
            </div>
          )}
        </div>
      );
    }

    return renderFallback();
  };

  const renderBadge = () => {
    if (!showBadge || badgeType === 'none') return null;

    const badgeIcon = {
      verified: <CheckCircle className="h-full w-full" />,
      featured: <Star className="h-full w-full fill-amber-400" />,
      hiring: <Zap className="h-full w-full" />,
    };

    return (
      <div className={cn(
        'absolute rounded-full p-1 shadow-lg flex items-center justify-center z-10',
        badgePositionClasses[badgePosition],
        badgeStyles[badgeType],
        sizeClasses.badge
      )}>
        {badgeIcon[badgeType]}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'relative flex-shrink-0 overflow-hidden transition-all duration-300 bg-gradient-to-br backdrop-blur-2xl',
        sizeClasses.container,
        variantClasses[variant],
        colorClasses,
        bordered && 'border border-white/10',
        shadow && 'shadow-xl shadow-black/10',
        hoverEffect && 'hover:scale-105 hover:border-primary/40 hover:shadow-primary/20',
        grayscale && 'grayscale',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {renderLogo()}
      {renderBadge()}
    </div>
  );
};

// =============================================
// 2. COMPANY LOGO WITH TOOLTIP
// =============================================

export const CompanyLogoWithTooltip = ({
  tooltip,
  tooltipPosition = 'top',
  ...props
}: CompanyLogoWithTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);

  if (!tooltip) {
    return <CompanyLogo {...props} />;
  }

  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2.5',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2.5',
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <CompanyLogo {...props} />
      {showTooltip && (
        <div className={cn(
          'absolute z-50 px-3 py-1.5 rounded-xl bg-background/90 text-foreground text-xs font-semibold whitespace-nowrap pointer-events-none shadow-xl border border-white/10 backdrop-blur-2xl animate-in fade-in-50 duration-200',
          positionStyles[tooltipPosition]
        )}>
          {tooltip}
        </div>
      )}
    </div>
  );
};

// =============================================
// 3. COMPANY LOGO GROUP
// =============================================

export const CompanyLogoGroup = ({
  companies,
  className,
  size = 'default',
  max = 5,
  spacing = 'default',
  showTooltips = true,
  onCompanyClick,
}: CompanyLogoGroupProps) => {
  const displayCompanies = companies.slice(0, max);
  const remaining = companies.length - max;

  const spacingClasses = {
    sm: '-space-x-2',
    default: '-space-x-3',
    lg: '-space-x-4',
  };

  const ringSpacing = {
    sm: 'ring-2 ring-background/80',
    default: 'ring-2 ring-background/80',
    lg: 'ring-2 ring-background/80',
  };

  return (
    <div className={cn('flex items-center', spacingClasses[spacing], className)}>
      {displayCompanies.map((company, index) => (
        <div
          key={company.slug || company.id || index}
          className={cn(
            'relative transition-transform hover:z-20 hover:scale-110',
            index > 0 && ringSpacing[spacing]
          )}
        >
          {showTooltips ? (
            <CompanyLogoWithTooltip
              name={company.name}
              logoUrl={company.logo_url || company.logoUrl}
              size={size}
              tooltip={company.name}
              tooltipPosition="bottom"
              onClick={() => onCompanyClick?.(company.slug || '')}
            />
          ) : (
            <CompanyLogo
              name={company.name}
              logoUrl={company.logo_url || company.logoUrl}
              size={size}
              onClick={() => onCompanyClick?.(company.slug || '')}
            />
          )}
        </div>
      ))}

      {remaining > 0 && (
        <div className={cn(
          'flex items-center justify-center rounded-2xl bg-white/10 text-xs font-bold text-foreground border border-white/10 backdrop-blur-2xl shadow-xl transition-transform hover:z-20 hover:scale-110',
          ringSpacing[spacing],
          size === 'xs' && 'w-6 h-6 text-[8px]',
          size === 'sm' && 'w-8 h-8 text-[10px]',
          size === 'default' && 'w-10 h-10 text-sm',
          size === 'lg' && 'w-12 h-12 text-base',
          size === 'xl' && 'w-16 h-16 text-xl',
          size === '2xl' && 'w-20 h-20 text-2xl',
          size === '3xl' && 'w-24 h-24 text-3xl'
        )}>
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default CompanyLogo;