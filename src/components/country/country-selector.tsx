'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe, MapPin, Check, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useCountry } from '@/providers/country-provider';
import { formatCountryDisplay, getPopularCountries, searchCountries } from '@/lib/utils/country';
import { COUNTRIES } from '@/lib/constants/countries';
import { CountryDropdown } from './country-dropdown';

interface CountrySelectorProps {
  className?: string;
  variant?: 'default' | 'compact' | 'full';
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  className = '',
  variant = 'default',
}) => {
  const {
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,
    detectedCountry,
    setCountry,
    setWorldwide,
    isLoading
  } = useCountry();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleSelect = (countryCode: string) => {
    if (countryCode === 'WW') {
      setWorldwide();
    } else {
      setCountry(countryCode);
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setSearchQuery('');
    }
  };

  // Get display text
  const getDisplayText = () => {
    if (isWorldwide) return 'Worldwide';
    return selectedCountryName || 'Select Country';
  };

  const getDisplayFlag = () => {
    if (isWorldwide) return '🌍';
    return selectedCountryFlag || '🌍';
  };

  // Compact variant (for mobile)
  if (variant === 'compact') {
    return (
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        className={cn(
          'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all hover:bg-muted/60',
          className
        )}
        aria-label="Select country"
      >
        <span className="text-base">{getDisplayFlag()}</span>
        <span className="max-w-[60px] truncate">{getDisplayText()}</span>
        <ChevronDown className={cn(
          'h-3.5 w-3.5 text-muted-foreground transition-transform duration-200',
          isOpen && 'rotate-180'
        )} />
      </button>
    );
  }

  // Full variant (desktop)
  return (
    <div className={cn('relative', className)}>
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        className={cn(
          'flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2 text-sm font-bold transition-all hover:border-primary/40 hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/20',
          isOpen && 'border-primary/40 bg-primary/5 ring-2 ring-primary/20'
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="text-base">{getDisplayFlag()}</span>
        <span className="hidden sm:inline">{getDisplayText()}</span>
        <span className="sm:hidden text-xs">{getDisplayText().substring(0, 3)}</span>
        {isLoading && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        )}
        <ChevronDown className={cn(
          'h-4 w-4 text-muted-foreground transition-transform duration-200',
          isOpen && 'rotate-180'
        )} />
      </button>

      {/* Dropdown */}
      <CountryDropdown
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSearchQuery('');
        }}
        selectedCountry={selectedCountry}
        isWorldwide={isWorldwide}
        detectedCountry={detectedCountry}
        onSelect={handleSelect}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
};

export default CountrySelector;