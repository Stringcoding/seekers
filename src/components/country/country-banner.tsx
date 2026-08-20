import React from 'react';
import { MapPin, Globe, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { CountryQuickSwitcher } from './country-quick-switcher';

interface CountryBannerProps {
  className?: string;
  children?: React.ReactNode;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  jobCount: number;
  worldwideCount: number;
}

export const CountryBanner: React.FC<CountryBannerProps> = ({
  className = '',
  children,
  countryCode,
  countryName,
  countryFlag,
  jobCount,
  worldwideCount,
  ...props
}) => {
  // Get country slug for URL
  const countrySlug = countryName.toLowerCase().replace(/\s+/g, '-');

  return (
    <div
      className={`rounded-2xl border border-primary/10 bg-primary/[0.035] px-4 py-3.5 lg:px-5 lg:py-4 ${className}`}
      {...props}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary lg:h-10 lg:w-10">
            <MapPin className="h-4 w-4 lg:h-5 lg:w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black tracking-tight lg:text-lg">
              Jobs for {countryFlag} {countryName}
            </h2>
            <p className="text-xs font-medium text-muted-foreground lg:text-sm">
              {jobCount} opportunities available · {worldwideCount} worldwide
            </p>
          </div>

          <Link
            href={`/jobs/country/${countrySlug}`}
            className="hidden shrink-0 items-center gap-1 rounded-lg border border-primary/20 bg-background/80 px-3 py-1.5 text-xs font-bold text-primary transition-all hover:border-primary/40 hover:bg-primary/10 sm:inline-flex lg:px-3.5 lg:py-2"
          >
            View all
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Quick Country Switcher */}
        <div className="flex items-center gap-2 border-t border-primary/10 pt-3">
          <span className="text-xs font-bold text-muted-foreground">Quick switch:</span>
          <CountryQuickSwitcher
            currentCountry={countryCode}
            onSelect={() => { }}
          />
        </div>
      </div>

      {children}
    </div>
  );
};

export default CountryBanner;