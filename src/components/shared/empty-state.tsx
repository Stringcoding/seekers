'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Briefcase,
  Building2,
  BookOpen,
  Users,
  User,
  Settings,
  Bell,
  Sparkles,
  Zap,
  Rocket,
  ArrowRight,
  Plus,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  HelpCircle,
  ThumbsUp,
  Heart,
  Star,
  Award,
  Shield,
  Crown,
  Medal,
  Trophy,
  TrendingUp,
  Clock,
  Calendar,
  MapPin,
  DollarSign,
  Globe,
  Mail,
  Phone,
  MessageSquare,
  FileText,
  Link as LinkIcon,
  ExternalLink,
  Copy,
  Check,
  X,
  Menu,
  MoreHorizontal,
  Grid,
  LayoutGrid,
  List,
  Layers,
  Hash,
  Tag,
  Compass,
  Target,
  Flag,
  Lightbulb,
  Sparkle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types with any for flexibility
export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: any;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
    variant?: 'default' | 'outline' | 'ghost' | 'premium' | any;
    icon?: any;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
    variant?: 'default' | 'outline' | 'ghost' | 'premium' | any;
    icon?: any;
  };
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'hero';
  loading?: boolean;
  // ✅ FIXED: Use a more specific type or keep as any with a type guard
  illustration?: 'default' | 'search' | 'jobs' | 'companies' | 'users' | 'settings' | 'custom' | any;
  size?: 'sm' | 'default' | 'lg' | 'xl';
  showBorder?: boolean;
  showShadow?: boolean;
  animated?: boolean;
  children?: any;
}

// Illustration mapping with rose/primary accents
const ILLUSTRATIONS = {
  default: <Search className="h-10 w-10 text-rose-500" />,
  search: <Search className="h-10 w-10 text-rose-500" />,
  jobs: <Briefcase className="h-10 w-10 text-rose-500" />,
  companies: <Building2 className="h-10 w-10 text-rose-500" />,
  users: <Users className="h-10 w-10 text-rose-500" />,
  settings: <Settings className="h-10 w-10 text-rose-500" />,
  custom: null,
};

// ✅ FIXED: Define valid illustration keys as a type
type IllustrationKey = keyof typeof ILLUSTRATIONS;

// ✅ FIXED: Helper function to safely get illustration
const getSafeIllustration = (illustration: any) => {
  if (!illustration) return ILLUSTRATIONS.default;
  // Check if it's a valid key
  if (typeof illustration === 'string' && illustration in ILLUSTRATIONS) {
    return ILLUSTRATIONS[illustration as IllustrationKey];
  }
  return ILLUSTRATIONS.default;
};

// Size styles
const sizeStyles = {
  sm: {
    container: 'p-5',
    iconWrapper: 'w-12 h-12',
    title: 'text-base',
    description: 'text-xs',
    actions: 'mt-3',
  },
  default: {
    container: 'p-8',
    iconWrapper: 'w-16 h-16',
    title: 'text-xl',
    description: 'text-sm',
    actions: 'mt-5',
  },
  lg: {
    container: 'p-10',
    iconWrapper: 'w-20 h-20',
    title: 'text-2xl',
    description: 'text-base',
    actions: 'mt-6',
  },
  xl: {
    container: 'p-14',
    iconWrapper: 'w-24 h-24',
    title: 'text-3xl',
    description: 'text-lg',
    actions: 'mt-8',
  },
};

// Glassmorphic variant styles
const variantStyles = {
  default: 'bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5',
  compact: 'bg-white/50 dark:bg-zinc-950/50 backdrop-blur-xl border-white/15 dark:border-white/10 shadow-lg',
  minimal: 'bg-transparent border-0 shadow-none',
  hero: 'bg-gradient-to-br from-rose-500/15 via-background/60 to-background/40 backdrop-blur-3xl border-rose-500/30 shadow-2xl shadow-rose-500/10',
};

export const EmptyState = ({
  title = 'Nothing to see here',
  description = 'There are no items to display at the moment.',
  icon,
  action,
  secondaryAction,
  className,
  variant = 'default',
  loading = false,
  illustration = 'default',
  size = 'default',
  showBorder = true,
  showShadow = true,
  animated = true,
  children,
}: EmptyStateProps) => {
  const [isHovered, setIsHovered] = useState(false);

  // ✅ FIXED: Safely get the illustration
  const getIllustration = () => {
    if (icon) return icon;
    if (illustration === 'custom') return null;
    return getSafeIllustration(illustration);
  };

  // Loading state with glassmorphism placeholders
  if (loading) {
    return (
      <Card className={cn(
        'text-center rounded-3xl overflow-hidden',
        variantStyles[variant],
        showBorder ? 'border' : 'border-0',
        showShadow ? '' : 'shadow-none',
        sizeStyles[size].container,
        className
      )}>
        <div className="flex flex-col items-center justify-center space-y-4">
          <Skeleton className={cn('rounded-3xl', sizeStyles[size].iconWrapper)} />
          <Skeleton className={cn('h-6 w-48 rounded-xl', sizeStyles[size].title)} />
          <Skeleton className={cn('h-4 w-64 rounded-lg', sizeStyles[size].description)} />
          <Skeleton className="h-10 w-32 rounded-xl mt-2" />
        </div>
      </Card>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center text-center',
        sizeStyles[size].container,
        className
      )}>
        <div className={cn(
          'mb-4 p-4 rounded-3xl bg-rose-500/10 border border-rose-500/20 backdrop-blur-sm text-rose-500 flex items-center justify-center shadow-inner',
          sizeStyles[size].iconWrapper
        )}>
          {getIllustration()}
        </div>
        <h3 className={cn(
          'font-bold tracking-tight text-foreground mb-1',
          sizeStyles[size].title
        )}>
          {title}
        </h3>
        <p className={cn(
          'text-muted-foreground/90 max-w-sm',
          sizeStyles[size].description
        )}>
          {description}
        </p>
        {children}
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <Card className={cn(
        'text-center rounded-3xl overflow-hidden transition-all duration-300',
        variantStyles[variant],
        showBorder ? 'border' : 'border-0',
        showShadow ? '' : 'shadow-none',
        sizeStyles[size].container,
        className
      )}>
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className={cn(
            'rounded-2xl bg-rose-500/10 border border-rose-500/20 backdrop-blur-sm p-4 text-rose-500 flex items-center justify-center shadow-sm',
            sizeStyles[size].iconWrapper
          )}>
            {getIllustration()}
          </div>
          <div>
            <h3 className={cn(
              'font-bold tracking-tight text-foreground',
              sizeStyles[size].title
            )}>
              {title}
            </h3>
            <p className={cn(
              'text-muted-foreground/90 max-w-sm mt-1',
              sizeStyles[size].description
            )}>
              {description}
            </p>
          </div>
          {action && (
            <div className={cn('flex flex-col sm:flex-row gap-2.5 w-full justify-center', sizeStyles[size].actions)}>
              <Button
                size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                variant={action.variant || 'default'}
                onClick={action.onClick}
                asChild={!!action.href}
                className="rounded-xl shadow-md shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 text-white gap-2 font-semibold"
              >
                {action.href ? (
                  <Link href={action.href}>
                    {action.icon && <span>{action.icon}</span>}
                    {action.label}
                  </Link>
                ) : (
                  <>
                    {action.icon && <span>{action.icon}</span>}
                    {action.label}
                  </>
                )}
              </Button>
              {secondaryAction && (
                <Button
                  size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                  variant={secondaryAction.variant || 'outline'}
                  onClick={secondaryAction.onClick}
                  asChild={!!secondaryAction.href}
                  className="rounded-xl border-white/20 bg-background/50 backdrop-blur-sm"
                >
                  {secondaryAction.href ? (
                    <Link href={secondaryAction.href}>
                      {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                      {secondaryAction.label}
                    </Link>
                  ) : (
                    <>
                      {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                      {secondaryAction.label}
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
          {children}
        </div>
      </Card>
    );
  }

  // Hero variant
  if (variant === 'hero') {
    return (
      <Card className={cn(
        'text-center rounded-3xl overflow-hidden relative',
        variantStyles[variant],
        showBorder ? 'border' : 'border-0',
        showShadow ? '' : 'shadow-none',
        sizeStyles[size].container,
        className
      )}>
        {/* Glowing blur accents */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/15 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />

        <div className="relative flex flex-col items-center justify-center space-y-4">
          <div className={cn(
            'rounded-3xl bg-gradient-to-br from-rose-500/20 to-orange-500/10 border border-rose-500/30 p-5 shadow-xl shadow-rose-500/10 flex items-center justify-center text-rose-500 backdrop-blur-md',
            sizeStyles[size].iconWrapper,
            animated && 'animate-pulse'
          )}>
            {getIllustration()}
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className={cn(
              'font-extrabold tracking-tight text-foreground',
              sizeStyles[size].title
            )}>
              {title}
            </h3>
            <p className={cn(
              'text-muted-foreground/90',
              sizeStyles[size].description
            )}>
              {description}
            </p>
          </div>
          {action && (
            <div className={cn('flex flex-col sm:flex-row gap-3 w-full justify-center', sizeStyles[size].actions)}>
              <Button
                size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                variant={action.variant || 'default'}
                onClick={action.onClick}
                asChild={!!action.href}
                className="rounded-2xl px-6 py-6 font-semibold shadow-lg shadow-rose-500/25 bg-rose-600 hover:bg-rose-700 text-white gap-2 transition-all hover:scale-105"
              >
                {action.href ? (
                  <Link href={action.href}>
                    {action.icon && <span>{action.icon}</span>}
                    {action.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    {action.icon && <span>{action.icon}</span>}
                    {action.label}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
              {secondaryAction && (
                <Button
                  size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                  variant={secondaryAction.variant || 'outline'}
                  onClick={secondaryAction.onClick}
                  asChild={!!secondaryAction.href}
                  className="rounded-2xl px-6 py-6 border-white/20 bg-background/50 backdrop-blur-sm font-semibold"
                >
                  {secondaryAction.href ? (
                    <Link href={secondaryAction.href}>
                      {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                      {secondaryAction.label}
                    </Link>
                  ) : (
                    <>
                      {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                      {secondaryAction.label}
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
          {children}
        </div>
      </Card>
    );
  }

  // Default variant with glassmorphism and subtle hover state
  return (
    <Card
      className={cn(
        'text-center rounded-3xl overflow-hidden transition-all duration-300',
        variantStyles[variant],
        showBorder ? 'border' : 'border-0',
        showShadow ? '' : 'shadow-none',
        sizeStyles[size].container,
        isHovered && 'shadow-2xl shadow-rose-500/10 border-rose-500/40',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={cn(
          'rounded-3xl bg-rose-500/10 border border-rose-500/20 backdrop-blur-md p-5 text-rose-500 flex items-center justify-center shadow-lg transition-transform duration-300',
          sizeStyles[size].iconWrapper,
          isHovered && 'scale-110 rotate-3'
        )}>
          {getIllustration()}
        </div>
        <div className="space-y-1.5 max-w-sm mx-auto">
          <h3 className={cn(
            'font-bold tracking-tight text-foreground',
            sizeStyles[size].title
          )}>
            {title}
          </h3>
          <p className={cn(
            'text-muted-foreground/90',
            sizeStyles[size].description
          )}>
            {description}
          </p>
        </div>
        {action && (
          <div className={cn('flex flex-col sm:flex-row gap-2.5 w-full justify-center', sizeStyles[size].actions)}>
            <Button
              size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
              variant={action.variant || 'default'}
              onClick={action.onClick}
              asChild={!!action.href}
              className="rounded-xl px-5 py-5 font-semibold shadow-md shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 text-white gap-2"
            >
              {action.href ? (
                <Link href={action.href}>
                  {action.icon && <span>{action.icon}</span>}
                  {action.label}
                </Link>
              ) : (
                <>
                  {action.icon && <span>{action.icon}</span>}
                  {action.label}
                </>
              )}
            </Button>
            {secondaryAction && (
              <Button
                size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
                variant={secondaryAction.variant || 'outline'}
                onClick={secondaryAction.onClick}
                asChild={!!secondaryAction.href}
                className="rounded-xl px-5 py-5 border-white/20 bg-background/50 backdrop-blur-sm font-semibold"
              >
                {secondaryAction.href ? (
                  <Link href={secondaryAction.href}>
                    {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                    {secondaryAction.label}
                  </Link>
                ) : (
                  <>
                    {secondaryAction.icon && <span className="mr-2">{secondaryAction.icon}</span>}
                    {secondaryAction.label}
                  </>
                )}
              </Button>
            )}
          </div>
        )}
        {children}
      </div>
    </Card>
  );
};

export default EmptyState;