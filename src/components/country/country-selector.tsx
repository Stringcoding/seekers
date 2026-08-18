'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Globe,
  ChevronDown,
  Check,
  Search,
  X,
  Sparkles,
} from 'lucide-react';

import { useCountry } from '@/providers/country-provider';
import { cn } from '@/lib/utils/cn';

// ============================================================
// TYPES
// ============================================================

type Country = {
  code: string;
  name: string;
  flag: string;
  region: string;
};

type CountrySelectorProps = {
  variant?: 'default' | 'compact' | 'full';
  className?: string;
};

// ============================================================
// COUNTRY DATA
// ============================================================

const countries: Country[] = [
  {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    region: 'Africa',
  },
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    region: 'North America',
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    region: 'Europe',
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    region: 'North America',
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    region: 'Asia',
  },
  {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    region: 'Europe',
  },
  {
    code: 'PH',
    name: 'Philippines',
    flag: '🇵🇭',
    region: 'Asia',
  },
  {
    code: 'BR',
    name: 'Brazil',
    flag: '🇧🇷',
    region: 'South America',
  },
  {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    region: 'Oceania',
  },
  {
    code: 'KE',
    name: 'Kenya',
    flag: '🇰🇪',
    region: 'Africa',
  },
  {
    code: 'ZA',
    name: 'South Africa',
    flag: '🇿🇦',
    region: 'Africa',
  },
  {
    code: 'MX',
    name: 'Mexico',
    flag: '🇲🇽',
    region: 'North America',
  },
  {
    code: 'ES',
    name: 'Spain',
    flag: '🇪🇸',
    region: 'Europe',
  },
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    region: 'Europe',
  },
  {
    code: 'IT',
    name: 'Italy',
    flag: '🇮🇹',
    region: 'Europe',
  },
  {
    code: 'NL',
    name: 'Netherlands',
    flag: '🇳🇱',
    region: 'Europe',
  },
  {
    code: 'SE',
    name: 'Sweden',
    flag: '🇸🇪',
    region: 'Europe',
  },
  {
    code: 'NO',
    name: 'Norway',
    flag: '🇳🇴',
    region: 'Europe',
  },
  {
    code: 'DK',
    name: 'Denmark',
    flag: '🇩🇰',
    region: 'Europe',
  },
  {
    code: 'FI',
    name: 'Finland',
    flag: '🇫🇮',
    region: 'Europe',
  },
  {
    code: 'PL',
    name: 'Poland',
    flag: '🇵🇱',
    region: 'Europe',
  },
  {
    code: 'UA',
    name: 'Ukraine',
    flag: '🇺🇦',
    region: 'Europe',
  },
  {
    code: 'RO',
    name: 'Romania',
    flag: '🇷🇴',
    region: 'Europe',
  },
  {
    code: 'BG',
    name: 'Bulgaria',
    flag: '🇧🇬',
    region: 'Europe',
  },
  {
    code: 'GR',
    name: 'Greece',
    flag: '🇬🇷',
    region: 'Europe',
  },
  {
    code: 'TR',
    name: 'Turkey',
    flag: '🇹🇷',
    region: 'Asia',
  },
  {
    code: 'IL',
    name: 'Israel',
    flag: '🇮🇱',
    region: 'Asia',
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    region: 'Asia',
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    region: 'Asia',
  },
  {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    region: 'Asia',
  },
  {
    code: 'MY',
    name: 'Malaysia',
    flag: '🇲🇾',
    region: 'Asia',
  },
  {
    code: 'ID',
    name: 'Indonesia',
    flag: '🇮🇩',
    region: 'Asia',
  },
  {
    code: 'VN',
    name: 'Vietnam',
    flag: '🇻🇳',
    region: 'Asia',
  },
  {
    code: 'TH',
    name: 'Thailand',
    flag: '🇹🇭',
    region: 'Asia',
  },
  {
    code: 'PK',
    name: 'Pakistan',
    flag: '🇵🇰',
    region: 'Asia',
  },
  {
    code: 'BD',
    name: 'Bangladesh',
    flag: '🇧🇩',
    region: 'Asia',
  },
  {
    code: 'EG',
    name: 'Egypt',
    flag: '🇪🇬',
    region: 'Africa',
  },
  {
    code: 'MA',
    name: 'Morocco',
    flag: '🇲🇦',
    region: 'Africa',
  },
  {
    code: 'TN',
    name: 'Tunisia',
    flag: '🇹🇳',
    region: 'Africa',
  },
  {
    code: 'DZ',
    name: 'Algeria',
    flag: '🇩🇿',
    region: 'Africa',
  },
  {
    code: 'GH',
    name: 'Ghana',
    flag: '🇬🇭',
    region: 'Africa',
  },
  {
    code: 'CM',
    name: 'Cameroon',
    flag: '🇨🇲',
    region: 'Africa',
  },
  {
    code: 'UG',
    name: 'Uganda',
    flag: '🇺🇬',
    region: 'Africa',
  },
  {
    code: 'TZ',
    name: 'Tanzania',
    flag: '🇹🇿',
    region: 'Africa',
  },
  {
    code: 'ZW',
    name: 'Zimbabwe',
    flag: '🇿🇼',
    region: 'Africa',
  },
  {
    code: 'WW',
    name: 'Worldwide',
    flag: '🌍',
    region: 'Global',
  },
];

// ============================================================
// GROUP COUNTRIES BY REGION
// ============================================================

const groupedCountries = countries.reduce<
  Record<string, Country[]>
>((groups, country) => {
  if (!groups[country.region]) {
    groups[country.region] = [];
  }

  groups[country.region].push(country);

  return groups;
}, {});

// ============================================================
// COUNTRY SELECTOR
// ============================================================

export const CountrySelector = ({
  variant = 'default',
  className,
}: CountrySelectorProps) => {
  // ==========================================================
  // COUNTRY CONTEXT
  // ==========================================================

  const {
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,
    setCountry,
    isLoading,
  } = useCountry();

  // ==========================================================
  // LOCAL STATE
  // ==========================================================

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ==========================================================
  // CURRENT COUNTRY
  // ==========================================================

  const currentCountry = useMemo<Country>(() => {
    const found = countries.find(
      (country) => country.code === selectedCountry
    );

    if (found) {
      return found;
    }

    return {
      code: selectedCountry || 'US',
      name: selectedCountryName || 'United States',
      flag: selectedCountryFlag || '🇺🇸',
      region: isWorldwide ? 'Global' : 'Unknown',
    };
  }, [
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,
  ]);

  // ==========================================================
  // FILTER COUNTRIES
  // ==========================================================

  const filteredCountries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return countries;
    }

    return countries.filter((country) => {
      return (
        country.name.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.region.toLowerCase().includes(query)
      );
    });
  }, [searchQuery]);

  // ==========================================================
  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  // ==========================================================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener(
      'mousedown',
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  // ==========================================================
  // ESCAPE KEY
  // ==========================================================

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, []);

  // ==========================================================
  // FOCUS SEARCH INPUT
  // ==========================================================

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isOpen]);

  // ==========================================================
  // TOGGLE DROPDOWN
  // ==========================================================

  const toggleDropdown = () => {
    if (isLoading) {
      return;
    }

    setIsOpen((previous) => !previous);
  };

  // ==========================================================
  // SELECT COUNTRY
  // ==========================================================

  const handleSelect = async (countryCode: string) => {
    try {
      await setCountry(countryCode);

      setIsOpen(false);
      setSearchQuery('');
    } catch (error) {
      console.error(
        'Failed to select country:',
        error
      );
    }
  };

  // ==========================================================
  // SEARCH KEYBOARD HANDLER
  // ==========================================================

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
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
      void handleSelect(
        filteredCountries[0].code
      );
    }
  };

  // ==========================================================
  // COUNTRY BUTTON
  // ==========================================================

  const renderCountryButton = (
    country: Country
  ) => {
    const isSelected =
      selectedCountry === country.code ||
      (country.code === 'WW' && isWorldwide);

    return (
      <button
        key={country.code}
        type="button"
        onClick={() => {
          void handleSelect(country.code);
        }}
        className={cn(
          'flex w-full items-center',
          'gap-2 sm:gap-3',
          'px-2.5 sm:px-3.5',
          'py-1.5 sm:py-2.5',
          'rounded-lg sm:rounded-2xl',
          'text-xs sm:text-sm',
          'font-semibold',
          'transition-all duration-200',
          'hover:bg-rose-500/10',
          'hover:text-rose-600',
          isSelected
            ? [
                'border',
                'border-rose-500/25',
                'bg-rose-500/15',
                'font-bold',
                'text-rose-600',
                'shadow-sm',
              ]
            : [
                'border',
                'border-transparent',
                'text-foreground',
              ]
        )}
      >
        {/* Flag */}
        <span className="shrink-0 text-sm sm:text-base">
          {country.flag}
        </span>

        {/* Country name */}
        <div className="min-w-0 flex-1 text-left">
          <div className="truncate text-xs font-bold sm:text-sm">
            {country.name}
          </div>

          {searchQuery && (
            <div className="text-[8px] text-muted-foreground sm:text-[10px]">
              {country.region}
            </div>
          )}
        </div>

        {/* Country code */}
        <span
          className={cn(
            'shrink-0',
            'rounded-lg',
            'border',
            'border-zinc-200/60',
            'bg-muted/60',
            'px-1 sm:px-2',
            'py-0.5',
            'font-mono',
            'text-[8px] sm:text-[10px]',
            'font-bold',
            'text-muted-foreground',
            'dark:border-zinc-800/60'
          )}
        >
          {country.code}
        </span>

        {/* Selected indicator */}
        {isSelected && (
          <Check className="h-3 w-3 shrink-0 text-rose-500 sm:h-4 sm:w-4" />
        )}
      </button>
    );
  };

  // ==========================================================
  // DROPDOWN
  // ==========================================================

  const renderDropdown = () => {
    return (
      <div
        className={cn(
          'absolute top-full z-50 mt-2 sm:mt-3',
          variant === 'compact'
            ? 'right-0'
            : 'left-0',
          'w-[280px]',
          'sm:w-[320px]',
          'md:w-[400px]',
          'max-h-[80vh]',
          'sm:max-h-[90vh]',
          'overflow-hidden',
          'rounded-2xl',
          'sm:rounded-3xl',
          'border',
          'border-zinc-200/70',
          'bg-white/95',
          'shadow-2xl',
          'shadow-rose-500/10',
          'backdrop-blur-2xl',
          'dark:border-zinc-800/70',
          'dark:bg-zinc-950/95',
          'transition-all duration-300',
          isOpen
            ? [
                'pointer-events-auto',
                'translate-y-0',
                'opacity-100',
              ]
            : [
                'pointer-events-none',
                '-translate-y-2',
                'opacity-0',
              ]
        )}
      >
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="border-b border-zinc-200/60 bg-rose-500/5 p-3 dark:border-zinc-800/60 sm:p-4">
          <div className="mb-2 flex items-center gap-2 sm:mb-3 sm:gap-2.5">
            <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-500 shadow-sm sm:rounded-xl sm:p-2">
              <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>

            <div className="min-w-0">
              <span className="text-xs font-black text-foreground sm:text-sm">
                Select Location
              </span>

              <p className="hidden text-[10px] font-semibold text-muted-foreground sm:block">
                Tailor your job feed by region
              </p>
            </div>

            <span className="ml-auto rounded-full border border-rose-500/20 bg-rose-500/10 px-1.5 py-0.5 text-[8px] font-bold text-rose-500 sm:px-2.5 sm:text-[10px]">
              {countries.length}
            </span>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground sm:left-3.5 sm:h-4 sm:w-4" />

            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              placeholder="Search countries..."
              onChange={(event) => {
                setSearchQuery(event.target.value);
              }}
              onKeyDown={handleSearchKeyDown}
              onClick={(event) => {
                event.stopPropagation();
              }}
              className={cn(
                'w-full',
                'rounded-lg sm:rounded-2xl',
                'border',
                'border-zinc-200/70',
                'bg-background/60',
                'pl-7 sm:pl-10',
                'pr-7 sm:pr-9',
                'py-1.5 sm:py-2.5',
                'text-xs sm:text-sm',
                'text-foreground',
                'placeholder:text-muted-foreground/60',
                'shadow-inner',
                'backdrop-blur-sm',
                'focus:outline-none',
                'focus:ring-2',
                'focus:ring-rose-500/50',
                'dark:border-zinc-800/70'
              )}
            />

            {searchQuery && (
              <button
                type="button"
                aria-label="Clear country search"
                onClick={() => {
                  setSearchQuery('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-500 sm:right-3 sm:p-1"
              >
                <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ================================================== */}
        {/* COUNTRY LIST */}
        {/* ================================================== */}

        <div className="max-h-[260px] overflow-y-auto p-2 sm:max-h-[330px] sm:p-3 md:max-h-[380px]">
          {searchQuery ? (
            <div className="space-y-0.5 sm:space-y-1">
              {filteredCountries.length > 0 ? (
                filteredCountries.map(
                  renderCountryButton
                )
              ) : (
                <div className="space-y-2 py-8 text-center text-xs font-medium text-muted-foreground sm:py-12">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 sm:h-12 sm:w-12 sm:rounded-2xl">
                    <Globe className="h-4 w-4 sm:h-6 sm:w-6" />
                  </div>

                  <p className="text-xs sm:text-sm">
                    No countries found
                  </p>
                </div>
              )}
            </div>
          ) : (
            Object.entries(
              groupedCountries
            ).map(
              ([region, regionCountries]) => (
                <div
                  key={region}
                  className="mb-2 space-y-0.5 last:mb-0 sm:mb-3 sm:space-y-1"
                >
                  <div className="flex items-center gap-1 px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-muted-foreground sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[10px]">
                    <span className="h-1 w-1 rounded-full bg-rose-500 sm:h-1.5 sm:w-1.5" />

                    {region}
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    {regionCountries.map(
                      renderCountryButton
                    )}
                  </div>
                </div>
              )
            )
          )}
        </div>

        {/* ================================================== */}
        {/* FOOTER */}
        {/* ================================================== */}

        <div className="flex flex-col items-center justify-between gap-2 border-t border-zinc-200/60 bg-white/40 p-2 backdrop-blur-xl dark:border-zinc-800/60 dark:bg-zinc-900/40 sm:flex-row sm:gap-0 sm:p-3.5">
          <div className="flex items-center gap-1 text-center text-[8px] font-semibold text-muted-foreground sm:gap-1.5 sm:text-left sm:text-xs">
            <Sparkles className="h-3 w-3 text-rose-500 sm:h-3.5 sm:w-3.5" />

            <span>
              Jobs tailored to location
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setSearchQuery('');
            }}
            className="w-full rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-[8px] font-bold text-rose-500 transition-colors hover:text-rose-600 sm:w-auto sm:rounded-xl sm:px-3 sm:py-1 sm:text-xs"
          >
            Close
          </button>
        </div>
      </div>
    );
  };

  // ==========================================================
  // COMPACT VARIANT
  // ==========================================================

  if (variant === 'compact') {
    return (
      <div
        ref={dropdownRef}
        className={cn(
          'relative',
          className
        )}
      >
        <button
          type="button"
          onClick={toggleDropdown}
          disabled={isLoading}
          aria-label={`Select country. Current: ${currentCountry.name}`}
          aria-expanded={isOpen}
          className={cn(
            'relative',
            'inline-flex',
            'h-9 w-9',
            'items-center justify-center',
            'rounded-xl',
            'border',
            'border-zinc-200/70',
            'bg-white/80',
            'shadow-sm',
            'backdrop-blur-xl',
            'transition-all duration-200',
            'hover:border-rose-500/40',
            'hover:bg-rose-500/5',
            'focus:outline-none',
            'focus:ring-2',
            'focus:ring-rose-500/30',
            'disabled:pointer-events-none',
            'disabled:opacity-50',
            'dark:border-zinc-800/70',
            'dark:bg-zinc-900/80',
            isOpen &&
              'border-rose-500/50 bg-rose-500/5'
          )}
        >
          <span className="text-base leading-none">
            {currentCountry.flag}
          </span>

          <ChevronDown
            className={cn(
              'absolute',
              '-bottom-0.5',
              '-right-0.5',
              'h-3 w-3',
              'rounded-full',
              'bg-background',
              'text-muted-foreground',
              'transition-transform duration-200',
              isOpen &&
                'rotate-180 text-rose-500'
            )}
          />
        </button>

        {renderDropdown()}
      </div>
    );
  }

  // ==========================================================
  // FULL VARIANT
  // ==========================================================

  if (variant === 'full') {
    return (
      <div
        ref={dropdownRef}
        className={cn(
          'relative w-full',
          className
        )}
      >
        <button
          type="button"
          onClick={toggleDropdown}
          disabled={isLoading}
          aria-label={`Select country. Current: ${currentCountry.name}`}
          aria-expanded={isOpen}
          className={cn(
            'flex w-full items-center gap-3',
            'min-h-[64px]',
            'rounded-2xl',
            'border',
            'border-zinc-200/70',
            'bg-white/80',
            'px-4 py-3',
            'shadow-sm',
            'backdrop-blur-xl',
            'transition-all duration-300',
            'hover:border-rose-500/40',
            'hover:bg-rose-500/5',
            'hover:shadow-lg',
            'focus:outline-none',
            'focus:ring-2',
            'focus:ring-rose-500/30',
            'disabled:pointer-events-none',
            'disabled:opacity-50',
            'dark:border-zinc-800/70',
            'dark:bg-zinc-900/80',
            isOpen &&
              'border-rose-500/50 bg-rose-500/5'
          )}
        >
          {/* Flag */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-2xl">
            {currentCountry.flag}
          </div>

          {/* Information */}
          <div className="min-w-0 flex-1 text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Current Location
            </div>

            <div className="truncate text-sm font-black text-foreground sm:text-base">
              {currentCountry.name}
            </div>

            <div className="mt-0.5 text-xs font-medium text-muted-foreground">
              {isWorldwide
                ? 'Showing jobs worldwide'
                : 'Jobs tailored to this location'}
            </div>
          </div>

          {/* Code */}
          <span className="hidden rounded-lg border border-zinc-200/70 bg-muted/60 px-2 py-1 font-mono text-[10px] font-bold text-muted-foreground sm:inline-flex dark:border-zinc-800/70">
            {currentCountry.code}
          </span>

          {/* Chevron */}
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0',
              'text-muted-foreground',
              'transition-transform duration-300',
              isOpen &&
                'rotate-180 text-rose-500'
            )}
          />
        </button>

        {renderDropdown()}
      </div>
    );
  }

  // ==========================================================
  // DEFAULT VARIANT
  // ==========================================================

  return (
    <div
      ref={dropdownRef}
      className={cn(
        'relative',
        className
      )}
    >
      <button
        type="button"
        onClick={toggleDropdown}
        disabled={isLoading}
        aria-label={`Select country. Current: ${currentCountry.name}`}
        aria-expanded={isOpen}
        className={cn(
          'flex items-center',
          'gap-1.5 sm:gap-2.5',
          'min-h-[34px] sm:min-h-[40px]',
          'rounded-xl sm:rounded-2xl',
          'border',
          'border-white/20',
          'bg-white/75',
          'px-2 sm:px-3.5',
          'py-1.5 sm:py-2',
          'text-xs font-bold',
          'shadow-md',
          'backdrop-blur-xl',
          'transition-all duration-300',
          'hover:scale-[1.02]',
          'hover:border-rose-500/40',
          'hover:shadow-xl',
          'focus:outline-none',
          'focus:ring-2',
          'focus:ring-rose-500/50',
          'disabled:pointer-events-none',
          'disabled:opacity-50',
          'dark:border-white/10',
          'dark:bg-zinc-900/75',
          isOpen &&
            'border-rose-500/50 bg-rose-500/5'
        )}
      >
        <span className="text-sm sm:text-base">
          {currentCountry.flag}
        </span>

        <span className="hidden max-w-[110px] truncate font-bold text-foreground xs:inline">
          {currentCountry.name}
        </span>

        <span className="font-bold text-foreground xs:hidden">
          {currentCountry.code}
        </span>

        <ChevronDown
          className={cn(
            'h-3 w-3 text-muted-foreground sm:h-3.5 sm:w-3.5',
            'transition-transform duration-300',
            isOpen &&
              'rotate-180 text-rose-500'
          )}
        />
      </button>

      {renderDropdown()}
    </div>
  );
};

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default CountrySelector;