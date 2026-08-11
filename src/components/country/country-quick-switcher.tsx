import React from 'react';
import { useCountry } from '@/providers/country-provider';

interface CountryQuickSwitcherProps {
  className?: string;
  children?: React.ReactNode;
  currentCountry: string;
  onSelect: (countryCode: string) => void;
  popularCountries?: string[];
}

export const CountryQuickSwitcher: React.FC<CountryQuickSwitcherProps> = ({
  className = '',
  children,
  currentCountry,
  onSelect,
  popularCountries = ['NG', 'US', 'GB', 'CA', 'IN', 'KE', 'GH', 'ZA', 'AU', 'DE'],
  ...props
}) => {
  const { setCountry } = useCountry();

  const handleSelect = (code: string) => {
    setCountry(code);
    onSelect(code);
  };

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`} {...props}>
      {popularCountries.map((code) => (
        <button
          key={code}
          onClick={() => handleSelect(code)}
          className={`rounded-md px-2 py-1 text-[10px] font-bold transition-all lg:px-2.5 lg:py-1.5 lg:text-xs ${currentCountry === code
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'border border-border/60 bg-background hover:border-primary/40 hover:bg-primary/5'
            }`}
        >
          {code}
        </button>
      ))}
      <button
        onClick={() => handleSelect('WW')}
        className={`rounded-md px-2 py-1 text-[10px] font-bold transition-all lg:px-2.5 lg:py-1.5 lg:text-xs ${currentCountry === 'WW'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'border border-border/60 bg-background hover:border-primary/40 hover:bg-primary/5'
          }`}
      >
        🌍 WW
      </button>
    </div>
  );
};

export default CountryQuickSwitcher;