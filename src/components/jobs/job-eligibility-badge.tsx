'use client';

import { Badge } from '@/components/ui/badge';
import { CountryFlag } from '@/components/country/country-flag';
import { cn } from '@/lib/utils/cn';

interface JobEligibilityBadgeProps {
  className?: string;
  children?: React.ReactNode;
  countries: string[];
  isWorldwide: boolean;
  maxDisplay?: number;
}

export function JobEligibilityBadge({
  className,
  children,
  countries,
  isWorldwide,
  maxDisplay = 3,
}: JobEligibilityBadgeProps) {
  const displayCountries = countries.slice(0, maxDisplay);
  const remaining = Math.max(
    0,
    countries.length - displayCountries.length
  );

  if (isWorldwide) {
    return (
      <Badge
        className={cn(
          'border-blue-500/20 bg-blue-500/10 text-blue-700',
          'dark:text-blue-400',
          className
        )}
      >
        <span className="mr-1" aria-hidden="true">
          🌍
        </span>
        Worldwide
      </Badge>
    );
  }

  if (countries.length === 0) {
    return (
      <Badge
        variant="outline"
        className={cn(
          'border-border/50 text-muted-foreground',
          className
        )}
      >
        No countries specified
      </Badge>
    );
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {displayCountries.map((country) => {
        const countryCode = country.trim().toUpperCase();

        return (
          <Badge
            key={country}
            className="border-green-500/20 bg-green-500/10 text-green-700 dark:text-green-400"
          >
            <CountryFlag
              countryCode={countryCode}
              size="sm"
              className="mr-1"
            />
            {country}
          </Badge>
        );
      })}

      {remaining > 0 && (
        <Badge
          variant="outline"
          className="border-border/50 bg-muted text-muted-foreground"
        >
          +{remaining} more
        </Badge>
      )}

      {children}
    </div>
  );
}

export default JobEligibilityBadge;