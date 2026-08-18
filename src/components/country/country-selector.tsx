'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { useCountry } from '@/providers/country-provider';
import { CountryDropdown } from './country-dropdown';

interface CountrySelectorProps {
  className?: string;
  variant?: 'default' | 'compact' | 'full';
}

export function CountrySelector({
  className = '',
  variant = 'default',
}: CountrySelectorProps) {
  const {
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,
    detectedCountry,
    setCountry,
    setWorldwide,
    isLoading,
  } = useCountry();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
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

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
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
    setIsOpen((previous) => !previous);

    if (!isOpen) {
      setSearchQuery('');
    }
  };

  const displayText = isWorldwide
    ? 'Worldwide'
    : selectedCountryName || 'Select Country';

  const displayFlag = isWorldwide
    ? '🌍'
    : selectedCountryFlag || '🌍';

  /*
   * Compact variant
   */
  if (variant === 'compact') {
    return (
      <div className={cn('relative', className)}>
        <button
          ref={buttonRef}
          type="button"
          onClick={toggleDropdown}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5',
            'text-xs font-bold transition-all',
            'hover:bg-muted/60'
          )}
          aria-label="Select country"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span className="text-base" aria-hidden="true">
            {displayFlag}
          </span>

          <span className="max-w-[70px] truncate">
            {displayText}
          </span>

          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-muted-foreground transition-transform',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        <div ref={dropdownRef}>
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
      </div>
    );
  }

  /*
   * Default / Full variant
   */
  return (
    <div className={cn('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleDropdown}
        className={cn(
          'flex items-center gap-2 rounded-xl',
          'border border-border/60 bg-background',
          'px-3 py-2 text-sm font-bold',
          'transition-all',
          'hover:border-primary/40 hover:bg-primary/5',
          'focus:outline-none focus:ring-2 focus:ring-primary/20',
          isOpen &&
            'border-primary/40 bg-primary/5 ring-2 ring-primary/20'
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="text-base" aria-hidden="true">
          {displayFlag}
        </span>

        <span className="hidden sm:inline">
          {displayText}
        </span>

        <span className="sm:hidden text-xs">
          {displayText.substring(0, 3)}
        </span>

        {isLoading && (
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent"
            aria-label="Loading"
          />
        )}

        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <div ref={dropdownRef}>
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
    </div>
  );
}

export default CountrySelector;