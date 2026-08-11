import React from 'react';
import { useState } from 'react';
import { Search, X, Check, Globe } from 'lucide-react';
import { COUNTRIES } from '@/lib/constants/countries';

interface CountryDropdownProps {
  className?: string;
  children?: React.ReactNode;\n  selectedCountry: string;
  onSelect: (countryCode: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const CountryDropdown: React.FC<CountryDropdownProps> = ({ 
  className = '', 
  children,
  ...props 
}) => {
  return (
    <div className={`${className}`} {...props}>
      
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCountries = COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-0 mt-2 w-[320px] rounded-2xl border border-border/60 bg-card shadow-2xl p-4 z-50">
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search countries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-border/60 bg-background pl-9 pr-4 py-2 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="max-h-[300px] overflow-y-auto">
        {/* Detected country section */}
        <div className="mb-2 rounded-lg bg-muted/30 px-3 py-2 text-xs font-semibold text-muted-foreground">
          🌐 Detected: Nigeria
        </div>

        {/* Country list */}
        <div className="space-y-1">
          {filteredCountries.map((country) => (
            <button
              key={country.code}
              onClick={() => {
                onSelect(country.code);
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/5 transition-all"
            >
              <span className="flex items-center gap-3">
                <span className="text-base">{country.flag}</span>
                {country.name}
              </span>
              {selectedCountry === country.code && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </button>
          ))}
        </div>

        {/* Worldwide option */}
        <div className="mt-2 border-t border-border/50 pt-2">
          <button
            onClick={() => {
              onSelect('WW');
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold text-primary hover:bg-primary/5 transition-all"
          >
            <Globe className="h-4 w-4" />
            🌍 Worldwide
          </button>
        </div>
      </div>
    </div>
  );
      {children}
    </div>
  );
};

export default CountryDropdown;
