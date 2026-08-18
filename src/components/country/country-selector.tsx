'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { useCountry } from '@/providers/country-provider';
import { CountryDropdown } from './country-dropdown';

interface CountrySelectorProps {
  className?: string;
  variant?: 'default' | 'compact' | 'full';
}

export function CountrySelector({
  className,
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

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // ============================================================
  // CLOSE WHEN CLICKING OUTSIDE
  // ============================================================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        containerRef.current &&
        !containerRef.current.contains(target)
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
  // ESCAPE KEY
  // ============================================================

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // ============================================================
  // SELECTION
  // ============================================================

  const handleSelect = async (countryCode: string) => {
    try {
      if (countryCode === 'WW') {
        await setWorldwide();
      } else {
        await setCountry(countryCode);
      }
    } catch (error) {
      console.error('Failed to select country:', error);
    } finally {
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  // ============================================================
  // TOGGLE
  // ============================================================

  const handleToggle = () => {
    setIsOpen((previous) => !previous);

    if (isOpen) {
      setSearchQuery('');
    }
  };

  // ============================================================
  // DISPLAY
  // ============================================================

  const displayName = isWorldwide
    ? 'Worldwide'
    : selectedCountryName || 'Select Country';

  const displayFlag = isWorldwide
    ? '🌍'
    : selectedCountryFlag || '🌍';

  // ============================================================
  // COMPACT VARIANT
  // ============================================================

  if (variant === 'compact') {
    return (
      <div
        ref={containerRef}
        className={cn('relative', className)}
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={handleToggle}
          disabled={isLoading}
          aria-label="Select country"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className={cn(
            'flex items-center gap-1.5',
            'rounded-lg px-2.5 py-1.5',
            'text-xs font-bold',
            'transition-all',
            'hover:bg-muted/60',
            'focus:outline-none',
            'focus:ring-2 focus:ring-primary/20',
            isOpen && 'bg-primary/5',
          )}
        >
          <span className="text-base leading-none">
            {displayFlag}
          </span>

          <span className="max-w-[90px] truncate">
            {displayName}
          </span>

          {isLoading ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          ) : (
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-muted-foreground transition-transform',
                isOpen && 'rotate-180',
              )}
            />
          )}
        </button>

        <CountryDropdown
          isOpen={isOpen}
          onClose={() => {
            setIsOpen(false);
            setSearchQuery('');
          }}
          selectedCountry={selectedCountry || ''}
          isWorldwide={isWorldwide}
          detectedCountry={detectedCountry}
          onSelect={handleSelect}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </div>
    );
  }

  // ============================================================
  // DEFAULT / FULL VARIANT
  // ============================================================

  return (
    <div
      ref={containerRef}
      className={cn('relative', className)}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        disabled={isLoading}
        aria-label="Select country"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          'flex items-center gap-2',
          'rounded-xl border border-border/60',
          'bg-background px-3 py-2',
          'text-sm font-bold',
          'transition-all',
          'hover:border-primary/40',
          'hover:bg-primary/5',
          'focus:outline-none',
          'focus:ring-2 focus:ring-primary/20',
          isOpen &&
            'border-primary/40 bg-primary/5 ring-2 ring-primary/20',
        )}
      >
        <span className="text-base leading-none">
          {displayFlag}
        </span>

        <span
          className={cn(
            variant === 'full'
              ? 'inline'
              : 'hidden sm:inline',
          )}
        >
          {displayName}
        </span>

        {variant !== 'full' && (
          <span className="text-xs sm:hidden">
            {isWorldwide
              ? 'WW'
              : selectedCountry?.slice(0, 2) || '--'}
          </span>
        )}

        {isLoading ? (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : (
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
          />
        )}
      </button>

      <CountryDropdown
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSearchQuery('');
        }}
        selectedCountry={selectedCountry || ''}
        isWorldwide={isWorldwide}
        detectedCountry={detectedCountry}
        onSelect={handleSelect}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}

export default CountrySelector;