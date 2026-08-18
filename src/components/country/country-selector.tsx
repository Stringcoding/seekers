'use client';

import { useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { useCountry } from '@/providers/country-provider';

interface CountrySelectorProps {
  className?: string;
}

export function CountrySelector({
  className,
}: CountrySelectorProps) {
  const {
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,
    setCountry,
    setWorldwide,
    isLoading,
  } = useCountry();

  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = async (countryCode: string) => {
    if (countryCode === 'WW') {
      await setWorldwide();
    } else {
      await setCountry(countryCode);
    }

    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        disabled={isLoading}
        className="flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-semibold transition hover:bg-muted/50"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="text-base">
          {isWorldwide ? '🌍' : selectedCountryFlag}
        </span>

        <span className="hidden sm:inline">
          {isWorldwide
            ? 'Worldwide'
            : selectedCountryName || selectedCountry}
        </span>

        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border/60 bg-card p-2 shadow-xl">
          <button
            type="button"
            onClick={() => handleSelect('WW')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <span>🌍</span>
            <span>Worldwide</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('NG')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <span>🇳🇬</span>
            <span>Nigeria</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('US')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <span>🇺🇸</span>
            <span>United States</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('GB')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <span>🇬🇧</span>
            <span>United Kingdom</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default CountrySelector;