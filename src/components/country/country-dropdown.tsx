'use client';

import { useRef, useEffect } from 'react';
import { Search, X, Check, Globe, Badge, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatCountryDisplay, getPopularCountries, searchCountries } from '@/lib/utils/country';
import { COUNTRIES, WORLDWIDE_CODE, DEFAULT_COUNTRY } from '@/lib/constants/countries';

interface CountryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCountry: string;
  isWorldwide: boolean;
  detectedCountry: string;
  onSelect: (countryCode: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const CountryDropdown: React.FC<CountryDropdownProps> = ({
  isOpen,
  onClose,
  selectedCountry,
  isWorldwide,
  detectedCountry,
  onSelect,
  searchQuery,
  onSearchChange,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Get filtered countries
  const filteredCountries = searchQuery
    ? searchCountries(searchQuery)
    : COUNTRIES.filter(c => c.isSupported !== false);

  // Get popular countries
  const popularCountries = getPopularCountries();

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 mt-2 w-[360px] max-h-[480px] overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl z-50 animate-in slide-in-from-top-2 duration-200"
      role="listbox"
    >
      {/* Search Input */}
      <div className="relative p-3 border-b border-border/50">
        <Search className="absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search countries..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-xl border border-border/60 bg-background pl-9 pr-9 py-2.5 text-sm font-medium outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-muted-foreground"
          aria-label="Search countries"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="overflow-y-auto max-h-[380px] p-2 space-y-1.5">
        {/* Detected Country Section */}
        {!searchQuery && detectedCountry && (
          <div className="mb-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                Detected from your IP
              </span>
            </div>
            <button
              onClick={() => onSelect(detectedCountry)}
              className={cn(
                'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all hover:bg-primary/5',
                selectedCountry === detectedCountry && !isWorldwide && 'bg-primary/5 border border-primary/20'
              )}
              role="option"
              aria-selected={selectedCountry === detectedCountry}
            >
              <span className="flex items-center gap-3">
                <span className="text-base">{formatCountryDisplay(detectedCountry).split(' ')[0]}</span>
                <span>{formatCountryDisplay(detectedCountry).split(' ').slice(1).join(' ')}</span>
              </span>
              {selectedCountry === detectedCountry && !isWorldwide && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </button>
          </div>
        )}

        {/* Current Selection */}
        {!searchQuery && (
          <div className="mb-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                Your Browsing Country
              </span>
            </div>
            <button
              onClick={() => onSelect(isWorldwide ? WORLDWIDE_CODE : selectedCountry)}
              className={cn(
                'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition-all bg-primary/10 border border-primary/20'
              )}
            >
              <span className="flex items-center gap-3">
                <span className="text-base">{isWorldwide ? '🌍' : formatCountryDisplay(selectedCountry).split(' ')[0]}</span>
                <span>{isWorldwide ? 'Worldwide' : formatCountryDisplay(selectedCountry).split(' ').slice(1).join(' ')}</span>
              </span>
              <Badge className="bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
                Active
              </Badge>
            </button>
          </div>
        )}

        {/* Popular Countries */}
        {!searchQuery && popularCountries.length > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                Popular
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {popularCountries.slice(0, 9).map((country) => (
                <button
                  key={country.code}
                  onClick={() => onSelect(country.code)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition-all hover:bg-primary/5',
                    selectedCountry === country.code && !isWorldwide && 'bg-primary/10 border border-primary/20'
                  )}
                >
                  <span className="text-sm">{country.flag}</span>
                  <span className="truncate">{country.code}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* All Countries */}
        <div>
          <div className="flex items-center gap-1.5 px-3 py-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              {searchQuery ? 'Search Results' : 'All Countries'}
            </span>
            {searchQuery && (
              <span className="text-[10px] text-muted-foreground">
                ({filteredCountries.length})
              </span>
            )}
          </div>
          <div className="space-y-0.5 max-h-[200px] overflow-y-auto">
            {filteredCountries.map((country) => (
              <button
                key={country.code}
                onClick={() => onSelect(country.code)}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-primary/5',
                  selectedCountry === country.code && !isWorldwide && 'bg-primary/5'
                )}
                role="option"
                aria-selected={selectedCountry === country.code}
              >
                <span className="flex items-center gap-3">
                  <span className="text-base">{country.flag}</span>
                  <span>{country.name}</span>
                  {country.code === detectedCountry && !searchQuery && (
                    <span className="text-[10px] font-medium text-muted-foreground">(detected)</span>
                  )}
                </span>
                {selectedCountry === country.code && !isWorldwide && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}

            {filteredCountries.length === 0 && (
              <div className="px-3 py-6 text-center">
                <p className="text-sm text-muted-foreground">No countries found</p>
              </div>
            )}
          </div>
        </div>

        {/* Worldwide Option */}
        <div className="border-t border-border/50 pt-2 mt-2">
          <button
            onClick={() => onSelect(WORLDWIDE_CODE)}
            className={cn(
              'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition-all hover:bg-primary/5',
              isWorldwide && 'bg-primary/10 border border-primary/20'
            )}
            role="option"
            aria-selected={isWorldwide}
          >
            <span className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-primary" />
              <span>🌍 Worldwide</span>
            </span>
            {isWorldwide && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </button>
          <p className="px-3 py-1 text-[10px] text-muted-foreground">
            Show jobs available globally with no country restrictions
          </p>
        </div>
      </div>
    </div>
  );
};

export default CountryDropdown;