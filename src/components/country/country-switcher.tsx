'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown, MapPin, Globe2, Check } from 'lucide-react';
import { getCountryFlag, getCountryName } from '@/lib/utils/country';

interface Country {
  code: string;
  name: string;
  flag: string;
  slug: string;
}

interface CountrySwitcherProps {
  currentCountry: Country;
  supportedCountries?: Country[];
}

export function CountrySwitcher({ 
  currentCountry, 
  supportedCountries = [] 
}: CountrySwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  // Common countries with flags
  const defaultCountries: Country[] = [
    { code: 'WW', name: 'Worldwide', flag: '🌎', slug: 'worldwide' },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬', slug: 'nigeria' },
    { code: 'US', name: 'United States', flag: '🇺🇸', slug: 'united-states' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', slug: 'united-kingdom' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', slug: 'canada' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', slug: 'australia' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', slug: 'germany' },
    { code: 'FR', name: 'France', flag: '🇫🇷', slug: 'france' },
    { code: 'IN', name: 'India', flag: '🇮🇳', slug: 'india' },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪', slug: 'kenya' },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦', slug: 'south-africa' },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', slug: 'ghana' },
  ];

  const countries = supportedCountries.length > 0 ? supportedCountries : defaultCountries;

  const handleCountrySelect = async (country: Country) => {
    setIsLoading(true);
    setIsOpen(false);

    try {
      // 1. Save to localStorage for client-side persistence
      localStorage.setItem('preferredCountry', JSON.stringify({
        code: country.code,
        name: country.name,
        flag: country.flag,
        slug: country.slug,
      }));

      // 2. Save to Supabase profile (if logged in)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ 
            preferred_country: country.code,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);
      }

      // 3. Update URL and refresh page
      const url = country.code === 'WW' 
        ? '/' 
        : `/?country=${country.code}`;
      
      // Force a hard refresh to reload all country-specific data
      window.location.href = url;
      
    } catch (error) {
      console.error('Error saving country preference:', error);
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1.5 shadow-sm hover:border-primary/30"
          disabled={isLoading}
        >
          <span className="text-base">{currentCountry.flag}</span>
          <span className="text-xs font-bold text-foreground">
            {currentCountry.code === 'WW' ? 'Worldwide' : currentCountry.name}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent 
        align="start" 
        className="w-56 max-h-[400px] overflow-y-auto"
        sideOffset={8}
      >
        <div className="px-2 py-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Select your location
          </p>
        </div>

        <div className="border-t border-border/50 my-1" />

        {countries.map((country) => (
          <DropdownMenuItem
            key={country.code}
            onClick={() => handleCountrySelect(country)}
            className="flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{country.flag}</span>
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {country.name}
                </span>
                {country.code !== 'WW' && (
                  <span className="text-[10px] text-muted-foreground">
                    {country.code}
                  </span>
                )}
              </div>
            </div>
            {currentCountry.code === country.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}