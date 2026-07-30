'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// =============================================
// 1. TYPES
// =============================================

export interface Country {
  code: string;
  name: string;
  flag: string;
  region: string;
  currency?: string;
  languages?: string[];
  timezone?: string;
  dialCode?: string;
}

export interface CountryContextType {
  country: Country;
  countries: Country[];
  setCountry: (country: Country | string) => void;
  setCountryByCode: (code: string) => void;
  isLoading: boolean;
  detectedCountry: Country | null;
  isDetected: boolean;
  searchCountries: (query: string) => Country[];
  getCountryByCode: (code: string) => Country | undefined;
  getCountryByName: (name: string) => Country | undefined;
  formatCountryDisplay: (country: Country) => string;
}

// =============================================
// 2. COUNTRY DATA
// =============================================

const COUNTRIES: Country[] = [
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', region: 'Africa', currency: 'NGN', dialCode: '+234' },
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America', currency: 'USD', dialCode: '+1' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe', currency: 'GBP', dialCode: '+44' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America', currency: 'CAD', dialCode: '+1' },
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'Asia', currency: 'INR', dialCode: '+91' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe', currency: 'EUR', dialCode: '+49' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', region: 'Asia', currency: 'PHP', dialCode: '+63' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'South America', currency: 'BRL', dialCode: '+55' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Oceania', currency: 'AUD', dialCode: '+61' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Africa', currency: 'KES', dialCode: '+254' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', region: 'Africa', currency: 'ZAR', dialCode: '+27' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'North America', currency: 'MXN', dialCode: '+52' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe', currency: 'EUR', dialCode: '+34' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe', currency: 'EUR', dialCode: '+33' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe', currency: 'EUR', dialCode: '+39' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe', currency: 'EUR', dialCode: '+31' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe', currency: 'SEK', dialCode: '+46' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', region: 'Europe', currency: 'NOK', dialCode: '+47' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', region: 'Europe', currency: 'DKK', dialCode: '+45' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', region: 'Europe', currency: 'EUR', dialCode: '+358' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', region: 'Europe', currency: 'PLN', dialCode: '+48' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦', region: 'Europe', currency: 'UAH', dialCode: '+380' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴', region: 'Europe', currency: 'RON', dialCode: '+40' },
  { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', region: 'Europe', currency: 'BGN', dialCode: '+359' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', region: 'Europe', currency: 'EUR', dialCode: '+30' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', region: 'Asia', currency: 'TRY', dialCode: '+90' },
  { code: 'IL', name: 'Israel', flag: '🇮🇱', region: 'Asia', currency: 'ILS', dialCode: '+972' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', region: 'Asia', currency: 'AED', dialCode: '+971' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', region: 'Asia', currency: 'SAR', dialCode: '+966' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', region: 'Asia', currency: 'SGD', dialCode: '+65' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', region: 'Asia', currency: 'MYR', dialCode: '+60' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', region: 'Asia', currency: 'IDR', dialCode: '+62' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', region: 'Asia', currency: 'VND', dialCode: '+84' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', region: 'Asia', currency: 'THB', dialCode: '+66' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', region: 'Asia', currency: 'PKR', dialCode: '+92' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', region: 'Asia', currency: 'BDT', dialCode: '+880' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'Africa', currency: 'EGP', dialCode: '+20' },
  { code: 'MA', name: 'Morocco', flag: '🇲🇦', region: 'Africa', currency: 'MAD', dialCode: '+212' },
  { code: 'TN', name: 'Tunisia', flag: '🇹🇳', region: 'Africa', currency: 'TND', dialCode: '+216' },
  { code: 'DZ', name: 'Algeria', flag: '🇩🇿', region: 'Africa', currency: 'DZD', dialCode: '+213' },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭', region: 'Africa', currency: 'GHS', dialCode: '+233' },
  { code: 'CM', name: 'Cameroon', flag: '🇨🇲', region: 'Africa', currency: 'XAF', dialCode: '+237' },
  { code: 'UG', name: 'Uganda', flag: '🇺🇬', region: 'Africa', currency: 'UGX', dialCode: '+256' },
  { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', region: 'Africa', currency: 'TZS', dialCode: '+255' },
  { code: 'ZW', name: 'Zimbabwe', flag: '🇿🇼', region: 'Africa', currency: 'ZWL', dialCode: '+263' },
  { code: 'WW', name: 'Worldwide', flag: '🌍', region: 'Global', currency: 'USD', dialCode: 'N/A' },
];

const DEFAULT_COUNTRY = COUNTRIES.find(c => c.code === 'US')!;
const STORAGE_KEY = 'ai-seeker-country';
const DETECTED_KEY = 'ai-seeker-country-detected';

// =============================================
// 3. CREATE THE CONTEXT (MUST BE HERE!)
// =============================================

const CountryContext = createContext<CountryContextType | undefined>(undefined);

// =============================================
// 4. PROVIDER COMPONENT
// =============================================

interface CountryProviderProps {
  children: React.ReactNode;
  defaultCountry?: string;
  enableAutoDetection?: boolean;
  storageKey?: string;
}

export const CountryProvider = ({
  children,
  defaultCountry = 'US',
  enableAutoDetection = true,
  storageKey = STORAGE_KEY,
}: CountryProviderProps) => {
  const [country, setCountryState] = useState<Country>(DEFAULT_COUNTRY);
  const [detectedCountry, setDetectedCountry] = useState<Country | null>(null);
  const [isDetected, setIsDetected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Get country by code
  const getCountryByCode = useCallback((code: string): Country | undefined => {
    return COUNTRIES.find(c => c.code === code);
  }, []);

  // Get country by name
  const getCountryByName = useCallback((name: string): Country | undefined => {
    return COUNTRIES.find(c => c.name.toLowerCase() === name.toLowerCase());
  }, []);

  // Search countries
  const searchCountries = useCallback((query: string): Country[] => {
    if (!query.trim()) return COUNTRIES;
    const lowerQuery = query.toLowerCase().trim();
    return COUNTRIES.filter(c =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.code.toLowerCase().includes(lowerQuery) ||
      c.region.toLowerCase().includes(lowerQuery)
    );
  }, []);

  // Format country display
  const formatCountryDisplay = useCallback((country: Country): string => {
    return `${country.flag} ${country.name}`;
  }, []);

  // Detect user's country from IP
  const detectCountry = useCallback(async (): Promise<Country | null> => {
    try {
      const storedDetection = localStorage.getItem(DETECTED_KEY);
      if (storedDetection) {
        const parsed = JSON.parse(storedDetection);
        const country = getCountryByCode(parsed);
        if (country) {
          setDetectedCountry(country);
          setIsDetected(true);
          return country;
        }
      }

      if (enableAutoDetection) {
        const response = await fetch('https://ipapi.co/json/');
        if (response.ok) {
          const data = await response.json();
          const countryCode = data.country_code?.toUpperCase();
          if (countryCode) {
            const detected = getCountryByCode(countryCode);
            if (detected) {
              setDetectedCountry(detected);
              setIsDetected(true);
              localStorage.setItem(DETECTED_KEY, JSON.stringify(detected.code));
              return detected;
            }
          }
        }
      }
      return null;
    } catch (error) {
      console.error('Country detection failed:', error);
      return null;
    }
  }, [enableAutoDetection, getCountryByCode]);

  // Set country with persistence
  const setCountry = useCallback((newCountry: Country | string) => {
    let countryToSet: Country | undefined;

    if (typeof newCountry === 'string') {
      countryToSet = getCountryByCode(newCountry) || getCountryByName(newCountry);
    } else {
      countryToSet = newCountry;
    }

    if (countryToSet) {
      setCountryState(countryToSet);
      localStorage.setItem(storageKey, countryToSet.code);
      window.dispatchEvent(new StorageEvent('storage', {
        key: storageKey,
        newValue: countryToSet.code,
      }));
    }
  }, [getCountryByCode, getCountryByName, storageKey]);

  // Set country by code
  const setCountryByCode = useCallback((code: string) => {
    const country = getCountryByCode(code);
    if (country) {
      setCountry(country);
    }
  }, [getCountryByCode, setCountry]);

  // Initialize country on mount
  useEffect(() => {
    const initializeCountry = async () => {
      setIsLoading(true);

      try {
        const stored = localStorage.getItem(storageKey);
        let initialCountry: Country | null = null;

        if (stored) {
          initialCountry = getCountryByCode(stored) || null;
        }

        if (!initialCountry && enableAutoDetection) {
          const detected = await detectCountry();
          if (detected) {
            initialCountry = detected;
          }
        }

        if (!initialCountry) {
          const defaultCountryObj = getCountryByCode(defaultCountry) || DEFAULT_COUNTRY;
          initialCountry = defaultCountryObj;
        }

        if (initialCountry) {
          setCountryState(initialCountry);
          localStorage.setItem(storageKey, initialCountry.code);
        }
      } catch (error) {
        console.error('Error initializing country:', error);
        setCountryState(DEFAULT_COUNTRY);
        localStorage.setItem(storageKey, DEFAULT_COUNTRY.code);
      } finally {
        setIsLoading(false);
      }
    };

    initializeCountry();
  }, [storageKey, defaultCountry, enableAutoDetection, getCountryByCode, detectCountry]);

  // Listen for storage changes
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        const newCountry = getCountryByCode(e.newValue);
        if (newCountry && newCountry.code !== country.code) {
          setCountryState(newCountry);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey, country.code, getCountryByCode]);

  // Listen for custom country change events
  useEffect(() => {
    const handleCountryChange = (e: CustomEvent) => {
      const { countryCode } = e.detail;
      if (countryCode) {
        const newCountry = getCountryByCode(countryCode);
        if (newCountry) {
          setCountry(newCountry);
        }
      }
    };

    window.addEventListener('countryChange' as any, handleCountryChange);
    return () => window.removeEventListener('countryChange' as any, handleCountryChange);
  }, [getCountryByCode, setCountry]);

  const value: CountryContextType = {
    country,
    countries: COUNTRIES,
    setCountry,
    setCountryByCode,
    isLoading,
    detectedCountry,
    isDetected,
    searchCountries,
    getCountryByCode,
    getCountryByName,
    formatCountryDisplay,
  };

  return (
    <CountryContext.Provider value={value}>
      {children}
    </CountryContext.Provider>
  );
};

// =============================================
// 5. CUSTOM HOOKS
// =============================================

export const useCountry = (): CountryContextType => {
  const context = useContext(CountryContext);
  if (context === undefined) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
};

export const useCountryFilter = () => {
  const { country, countries } = useCountry();

  const getCountryJobs = useCallback(() => {
    return {
      country: country.code,
      region: country.region,
      isRemote: true,
      available: true,
    };
  }, [country]);

  const getAvailableCountries = useCallback(() => {
    return countries.filter(c => c.code !== 'WW');
  }, [countries]);

  const getCountryName = useCallback((code: string) => {
    const found = countries.find(c => c.code === code);
    return found?.name || code;
  }, [countries]);

  const getCountryFlag = useCallback((code: string) => {
    const found = countries.find(c => c.code === code);
    return found?.flag || '🌍';
  }, [countries]);

  return {
    currentCountry: country,
    getCountryJobs,
    getAvailableCountries,
    getCountryName,
    getCountryFlag,
  };
};

// =============================================
// 6. UTILITY FUNCTIONS
// =============================================

export const getBrowserCountry = (): Promise<string | null> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(null);
      return;
    }

    const language = navigator.language;
    const parts = language.split('-');
    if (parts.length > 1) {
      resolve(parts[1].toUpperCase());
      return;
    }

    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const timezoneMap: Record<string, string> = {
        'America/New_York': 'US',
        'America/Los_Angeles': 'US',
        'Europe/London': 'GB',
        'Europe/Paris': 'FR',
        'Europe/Berlin': 'DE',
        'Asia/Tokyo': 'JP',
        'Asia/Shanghai': 'CN',
        'Asia/Kolkata': 'IN',
        'Australia/Sydney': 'AU',
        'Africa/Lagos': 'NG',
      };
      resolve(timezoneMap[timezone] || null);
    } catch {
      resolve(null);
    }
  });
};

// =============================================
// 7. EXPORTS
// =============================================

export { COUNTRIES, DEFAULT_COUNTRY };
export default CountryProvider; 