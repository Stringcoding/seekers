'use client';

import { useEffect, useRef, useState } from 'react';
import { useCountry } from '@/providers/country-provider';
import {
  Globe,
  ChevronDown,
  Check,
  Search,
  X,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

// ============================================================
// TYPES
// ============================================================

export interface CountrySelectorProps {
  variant?: 'default' | 'compact';
}

// ============================================================
// COUNTRY DATA
// ============================================================

const countries = [
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', region: 'Africa' },
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America' },
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'Asia' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', region: 'Asia' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'South America' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Oceania' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Africa' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', region: 'Africa' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'North America' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', region: 'Europe' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', region: 'Europe' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', region: 'Europe' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', region: 'Europe' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦', region: 'Europe' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴', region: 'Europe' },
  { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', region: 'Europe' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', region: 'Europe' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', region: 'Asia' },
  { code: 'IL', name: 'Israel', flag: '🇮🇱', region: 'Asia' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', region: 'Asia' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', region: 'Asia' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', region: 'Asia' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', region: 'Asia' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', region: 'Asia' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', region: 'Asia' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', region: 'Asia' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', region: 'Asia' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', region: 'Asia' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'Africa' },
  { code: 'MA', name: 'Morocco', flag: '🇲🇦', region: 'Africa' },
  { code: 'TN', name: 'Tunisia', flag: '🇹🇳', region: 'Africa' },
  { code: 'DZ', name: 'Algeria', flag: '🇩🇿', region: 'Africa' },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭', region: 'Africa' },
  { code: 'CM', name: 'Cameroon', flag: '🇨🇲', region: 'Africa' },
  { code: 'UG', name: 'Uganda', flag: '🇺🇬', region: 'Africa' },
  { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', region: 'Africa' },
  { code: 'ZW', name: 'Zimbabwe', flag: '🇿🇼', region: 'Africa' },
  { code: 'WW', name: 'Worldwide', flag: '🌍', region: 'Global' },
];

// ============================================================
// GROUP COUNTRIES BY REGION
// ============================================================

const groupedCountries = countries.reduce(
  (acc, country) => {
    if (!acc[country.region]) {
      acc[country.region] = [];
    }

    acc[country.region].push(country);

    return acc;
  },
  {} as Record<string, typeof countries>,
);

// ============================================================
// COUNTRY SELECTOR
// ============================================================

export const CountrySelector = ({
  variant = 'default',
}: CountrySelectorProps) => {
  const { country, setCountry } = useCountry();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // CURRENT COUNTRY
  // ============================================================

  const currentCountry =
    countries.find(
      (item) =>
        item.code === country?.code ||
        item.name === country?.name,
    ) || countries[0];

  // ============================================================
  // FILTER COUNTRIES
  // ============================================================

  const filteredCountries = countries.filter((item) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query) ||
      item.region.toLowerCase().includes(query)
    );
  });

  // ============================================================
  // CLOSE WHEN CLICKING OUTSIDE
  // ============================================================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // ============================================================
  // FOCUS SEARCH
  // ============================================================

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);

      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  // ============================================================
  // SELECT COUNTRY
  // ============================================================

  const handleSelect = (selectedCode: string) => {
    const selectedCountry = countries.find(
      (item) => item.code === selectedCode,
    );

    if (!selectedCountry) {
      return;
    }

    setCountry(selectedCountry);
    setIsOpen(false);
    setSearchQuery('');
  };

  // ============================================================
  // KEYBOARD HANDLING
  // ============================================================

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setSearchQuery('');
      return;
    }

    if (
      event.key === 'Enter' &&
      filteredCountries.length > 0
    ) {
      handleSelect(filteredCountries[0].code);
    }
  };

  // ============================================================
  // TOGGLE
  // ============================================================

  const toggleOpen = () => {
    setIsOpen((previous) => !previous);

    if (isOpen) {
      setSearchQuery('');
    }
  };

  // ============================================================
  // VARIANT STYLES
  // ============================================================

  const isCompact = variant === 'compact';

  const triggerClasses = cn(
    'flex items-center transition-all duration-300',
    'bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl',
    'border border-white/20 dark:border-white/10',
    'shadow-md',
    'hover:border-rose-500/40 hover:shadow-xl',
    'focus:outline-none focus:ring-2 focus:ring-rose-500/50',
    'text-xs font-bold',
    isCompact
      ? [
          'gap-1.5',
          'px-2.5 py-1.5',
          'rounded-xl',
          'min-h-[34px]',
        ]
      : [
          'gap-2.5',
          'px-3.5 py-2',
          'rounded-2xl',
          'min-h-[40px]',
        ],
    isOpen &&
      'border-rose-500/50 bg-rose-500/5 text-rose-600',
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div
      ref={dropdownRef}
      className="relative"
    >
      {/* ======================================================
          TRIGGER
      ====================================================== */}

      <button
        type="button"
        onClick={toggleOpen}
        className={triggerClasses}
        aria-label="Select country"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span
          className={cn(
            isCompact ? 'text-sm' : 'text-base',
          )}
        >
          {currentCountry.flag}
        </span>

        {/* Default: show country name */}
        {!isCompact && (
          <span className="font-bold text-foreground truncate max-w-[180px]">
            {currentCountry.name}
          </span>
        )}

        {/* Compact: show country code */}
        {isCompact && (
          <span className="font-bold text-foreground">
            {currentCountry.code}
          </span>
        )}

        <ChevronDown
          className={cn(
            isCompact
              ? 'h-3 w-3'
              : 'h-3.5 w-3.5',
            'text-muted-foreground transition-transform duration-300',
            isOpen &&
              'rotate-180 text-rose-500',
          )}
        />
      </button>

      {/* ======================================================
          DROPDOWN
      ====================================================== */}

      <div
        className={cn(
          'absolute top-full left-0 mt-2',
          'bg-white/90 dark:bg-zinc-950/90',
          'backdrop-blur-2xl',
          'border border-white/20 dark:border-white/10',
          'rounded-2xl sm:rounded-3xl',
          'shadow-2xl shadow-rose-500/10',
          'overflow-hidden',
          'transition-all duration-300',
          'z-50',
          'w-[280px] sm:w-[320px] md:w-[400px]',
          'max-h-[80vh] sm:max-h-[90vh]',
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none',
        )}
      >
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="p-3 sm:p-4 border-b border-white/10 bg-rose-500/5">
          <div className="flex items-center gap-2 sm:gap-2.5 mb-2 sm:mb-3">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 shadow-sm">
              <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>

            <div>
              <span className="text-xs sm:text-sm font-black text-foreground">
                Select Location
              </span>

              <p className="text-[8px] sm:text-[10px] font-semibold text-muted-foreground hidden sm:block">
                Tailor your job feed by region
              </p>
            </div>

            <span className="ml-auto text-[8px] sm:text-[10px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 sm:px-2.5 py-0.5 rounded-full">
              {countries.length}
            </span>
          </div>

          {/* ==================================================
              SEARCH
          ================================================== */}

          <div className="relative">
            <Search className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />

            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              onKeyDown={handleKeyDown}
              onClick={(event) =>
                event.stopPropagation()
              }
              placeholder="Search countries..."
              className={cn(
                'w-full',
                'pl-7 sm:pl-10 pr-7 sm:pr-9',
                'py-1.5 sm:py-2.5',
                'text-xs sm:text-sm',
                'rounded-lg sm:rounded-2xl',
                'bg-background/60',
                'border border-white/20',
                'text-foreground',
                'placeholder:text-muted-foreground/60',
                'focus:outline-none',
                'focus:ring-2 focus:ring-rose-500/50',
                'backdrop-blur-sm',
                'shadow-inner',
              )}
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-0.5 sm:p-1 hover:bg-rose-500/10 rounded-full transition-colors text-muted-foreground hover:text-rose-500"
                aria-label="Clear search"
              >
                <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ====================================================
            COUNTRY LIST
        ==================================================== */}

        <div className="max-h-[200px] sm:max-h-[300px] md:max-h-[360px] overflow-y-auto p-2 sm:p-3 space-y-2 sm:space-y-3">
          {searchQuery ? (
            /* ==================================================
               SEARCH RESULTS
            ================================================== */

            <div className="space-y-0.5 sm:space-y-1">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((item) => {
                  const isSelected =
                    currentCountry.code === item.code;

                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() =>
                        handleSelect(item.code)
                      }
                      className={cn(
                        'w-full flex items-center gap-2 sm:gap-3',
                        'px-2.5 sm:px-3.5',
                        'py-1.5 sm:py-2.5',
                        'rounded-lg sm:rounded-2xl',
                        'text-xs sm:text-sm font-semibold',
                        'transition-all duration-200',
                        'hover:bg-rose-500/10',
                        'hover:text-rose-600',
                        isSelected
                          ? 'bg-rose-500/15 text-rose-600 font-bold border border-rose-500/25 shadow-sm'
                          : 'text-foreground',
                      )}
                    >
                      <span className="text-sm sm:text-base">
                        {item.flag}
                      </span>

                      <div className="flex-1 text-left">
                        <div className="font-bold text-xs sm:text-sm">
                          {item.name}
                        </div>

                        <div className="text-[8px] sm:text-[10px] text-muted-foreground">
                          {item.region}
                        </div>
                      </div>

                      <span className="text-[8px] sm:text-[10px] font-mono font-bold text-muted-foreground bg-muted/60 px-1 sm:px-2 py-0.5 rounded-lg border border-white/10">
                        {item.code}
                      </span>

                      {isSelected && (
                        <Check className="h-3 w-3 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="text-center py-6 sm:py-12 text-xs font-medium text-muted-foreground space-y-2">
                  <div className="w-8 h-8 sm:w-12 sm:h-12 mx-auto rounded-xl sm:rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                    <Globe className="h-4 w-4 sm:h-6 sm:w-6" />
                  </div>

                  <p className="text-xs sm:text-sm">
                    No countries found
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* ==================================================
               GROUPED COUNTRY LIST
            ================================================== */

            Object.entries(groupedCountries).map(
              ([region, regionCountries]) => (
                <div
                  key={region}
                  className="space-y-0.5 sm:space-y-1"
                >
                  <div className="text-[8px] sm:text-[10px] font-black tracking-wider text-muted-foreground uppercase px-2 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1 sm:gap-1.5">
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-rose-500" />
                    {region}
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    {regionCountries.map((item) => {
                      const isSelected =
                        currentCountry.code === item.code;

                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() =>
                            handleSelect(item.code)
                          }
                          className={cn(
                            'w-full flex items-center gap-2 sm:gap-3',
                            'px-2.5 sm:px-3.5',
                            'py-1.5 sm:py-2',
                            'rounded-lg sm:rounded-2xl',
                            'text-xs sm:text-sm font-semibold',
                            'transition-all duration-200',
                            'hover:bg-rose-500/10',
                            'hover:text-rose-600',
                            isSelected
                              ? 'bg-rose-500/15 text-rose-600 font-bold border border-rose-500/25 shadow-sm'
                              : 'text-foreground',
                          )}
                        >
                          <span className="text-sm sm:text-base">
                            {item.flag}
                          </span>

                          <span className="flex-1 text-left font-bold text-xs sm:text-sm truncate">
                            {item.name}
                          </span>

                          <span className="text-[8px] sm:text-[10px] font-mono font-bold text-muted-foreground bg-muted/60 px-1 sm:px-2 py-0.5 rounded-lg border border-white/10">
                            {item.code}
                          </span>

                          {isSelected && (
                            <Check className="h-3 w-3 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ),
            )
          )}
        </div>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <div className="p-2 sm:p-3.5 border-t border-white/10 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl flex flex-col sm:flex-row items-center gap-2 sm:gap-0 justify-between">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-xs font-semibold text-muted-foreground">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-500" />

            <span className="text-center sm:text-left">
              Jobs tailored to location
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setSearchQuery('');
            }}
            className="text-[8px] sm:text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg sm:rounded-xl bg-rose-500/10 border border-rose-500/20 w-full sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CountrySelector;