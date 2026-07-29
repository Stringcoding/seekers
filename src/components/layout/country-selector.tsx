'use client';

import { useState, useEffect, useRef } from 'react';
import { useCountry } from '@/providers/country-provider';
import {
  Globe,
  ChevronDown,
  Check,
  Search,
  X,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

// Country data with flags and codes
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

const groupedCountries = countries.reduce((acc, country) => {
  if (!acc[country.region]) {
    acc[country.region] = [];
  }
  acc[country.region].push(country);
  return acc;
}, {} as Record<string, typeof countries>);

export const CountrySelector = () => {
  const { country, setCountry } = useCountry();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentCountry = countries.find(c => c.name === country.name) || countries[0];

  const filteredCountries = countries.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSelect = (countryName: string) => {
    const selected = countries.find(c => c.name === countryName);
    if (selected) {
      setCountry(selected);
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchQuery('');
    }
    if (e.key === 'Enter' && filteredCountries.length > 0) {
      handleSelect(filteredCountries[0].name);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-300',
          'bg-background/60 dark:bg-background/40 backdrop-blur-2xl border border-white/10 shadow-lg',
          'hover:border-primary/50 hover:shadow-xl hover:scale-[1.02]',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          isOpen && 'border-primary/50 bg-primary/5 text-primary ring-2 ring-primary/20'
        )}
        aria-label="Select country"
        aria-expanded={isOpen}
      >
        <span className="text-base shadow-sm p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">{currentCountry.flag}</span>
        <span className="hidden sm:inline font-bold text-foreground">{currentCountry.name}</span>
        <span className="sm:hidden font-bold text-foreground">{currentCountry.code}</span>
        <ChevronDown className={cn(
          'h-3.5 w-3.5 text-muted-foreground transition-transform duration-300',
          isOpen && 'rotate-180 text-primary'
        )} />
      </button>

      {/* Dropdown Panel */}
      <div className={cn(
        'absolute top-full left-0 mt-3 w-[320px] sm:w-[400px]',
        'bg-background/85 dark:bg-background/75 backdrop-blur-3xl',
        'rounded-3xl border border-white/10 shadow-2xl shadow-primary/10',
        'overflow-hidden transition-all duration-300 z-50 relative',
        isOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
      )}>
        {/* Ambient background glows */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-white/5 backdrop-blur-md relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30 text-white">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-foreground font-heading">Select Your Location</span>
              <p className="text-[11px] text-muted-foreground font-medium">Tailor your job feed and insights by region</p>
            </div>
            <span className="ml-auto text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-xl backdrop-blur-md shadow-sm">
              {countries.length} countries
            </span>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search countries, regions..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-10 pr-9 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs font-semibold focus:outline-none focus:border-primary backdrop-blur-md text-foreground shadow-inner transition-all duration-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Country List */}
        <div className="max-h-[360px] overflow-y-auto p-3 space-y-3 relative z-10 custom-scrollbar">
          {searchQuery ? (
            <div className="space-y-1.5">
              {filteredCountries.length > 0 ? (
                filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleSelect(c.name)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-300',
                      'hover:bg-white/10 hover:text-primary',
                      country.name === c.name
                        ? 'bg-primary/15 text-primary font-bold border border-primary/30 shadow-md shadow-primary/10'
                        : 'text-foreground bg-white/5 border border-white/5'
                    )}
                  >
                    <span className="text-base p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">{c.flag}</span>
                    <div className="flex-1 text-left">
                      <div className="font-bold">{c.name}</div>
                      <div className="text-[10px] text-muted-foreground">{c.region}</div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-muted-foreground bg-white/10 px-2.5 py-1 rounded-xl border border-white/10 backdrop-blur-md">
                      {c.code}
                    </span>
                    {country.name === c.name && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </button>
                ))
              ) : (
                <div className="text-center py-12 text-xs font-medium text-muted-foreground space-y-2 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shadow-inner">
                    <Globe className="h-6 w-6" />
                  </div>
                  <p>No countries found matching "{searchQuery}"</p>
                </div>
              )}
            </div>
          ) : (
            Object.entries(groupedCountries).map(([region, regionCountries]) => (
              <div key={region} className="space-y-1.5">
                <div className="text-[10px] font-black tracking-wider text-muted-foreground uppercase px-3 py-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {region}
                </div>
                <div className="space-y-1.5">
                  {regionCountries.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => handleSelect(c.name)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-300',
                        'hover:bg-white/10 hover:text-primary',
                        country.name === c.name
                          ? 'bg-primary/15 text-primary font-bold border border-primary/30 shadow-md shadow-primary/10'
                          : 'text-foreground bg-white/5 border border-white/5'
                      )}
                    >
                      <span className="text-base p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">{c.flag}</span>
                      <span className="flex-1 text-left font-bold">{c.name}</span>
                      <span className="text-[10px] font-mono font-bold text-muted-foreground bg-white/10 px-2.5 py-1 rounded-xl border border-white/10 backdrop-blur-md">
                        {c.code}
                      </span>
                      {country.name === c.name && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Jobs tailored to location</span>
          </div>
          <button
            onClick={() => {
              setIsOpen(false);
              setSearchQuery('');
            }}
            className="text-xs font-bold text-primary hover:text-primary/80 transition-colors px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 backdrop-blur-md shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CountrySelector;