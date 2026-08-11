'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getDetectedCountry } from '@/lib/actions/country/get-detected-country';
import { getCountryPreference, setCountryPreference } from '@/lib/actions/country/set-country-preference';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { COUNTRIES } from '@/lib/constants/countries';

interface CountryContextType {
  detectedCountry: string;
  detectedCountryName: string;
  detectedCountryFlag: string;
  selectedCountry: string;
  selectedCountryName: string;
  selectedCountryFlag: string;
  isWorldwide: boolean;
  setCountry: (countryCode: string) => void;
  setWorldwide: () => void;
  resetToDetected: () => void;
  isLoading: boolean;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export function CountryProvider({ children }: { children: ReactNode }) {
  const [detectedCountry, setDetectedCountry] = useState('US');
  const [detectedCountryName, setDetectedCountryName] = useState('United States');
  const [detectedCountryFlag, setDetectedCountryFlag] = useState('🇺🇸');
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [selectedCountryName, setSelectedCountryName] = useState('United States');
  const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇺🇸');
  const [isWorldwide, setIsWorldwide] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize country detection
  useEffect(() => {
    const initCountry = async () => {
      try {
        // Get detected country
        const detected = await getDetectedCountry();
        setDetectedCountry(detected.code);
        setDetectedCountryName(detected.name);
        setDetectedCountryFlag(detected.flag);

        // Get saved preference
        const preference = await getCountryPreference();

        if (preference.isWorldwide) {
          setWorldwide();
        } else if (preference.countryCode) {
          const name = getCountryName(preference.countryCode) || preference.countryCode;
          const flag = getCountryFlag(preference.countryCode) || '🌍';
          setSelectedCountry(preference.countryCode);
          setSelectedCountryName(name);
          setSelectedCountryFlag(flag);
          setIsWorldwide(false);
        } else {
          // Use detected country
          setSelectedCountry(detected.code);
          setSelectedCountryName(detected.name);
          setSelectedCountryFlag(detected.flag);
          setIsWorldwide(false);
        }
      } catch (error) {
        console.error('Error initializing country:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initCountry();
  }, []);

  const setCountry = (countryCode: string) => {
    const name = getCountryName(countryCode) || countryCode;
    const flag = getCountryFlag(countryCode) || '🌍';
    setSelectedCountry(countryCode);
    setSelectedCountryName(name);
    setSelectedCountryFlag(flag);
    setIsWorldwide(false);

    // Save preference
    setCountryPreference(countryCode).catch((error) => {
      console.error('Error saving country preference:', error);
    });
  };

  const setWorldwide = () => {
    setIsWorldwide(true);
    setSelectedCountry('WW');
    setSelectedCountryName('Worldwide');
    setSelectedCountryFlag('🌍');
  };

  const resetToDetected = () => {
    setSelectedCountry(detectedCountry);
    setSelectedCountryName(detectedCountryName);
    setSelectedCountryFlag(detectedCountryFlag);
    setIsWorldwide(false);

    // Save preference
    setCountryPreference(detectedCountry).catch((error) => {
      console.error('Error saving country preference:', error);
    });
  };

  return (
    <CountryContext.Provider
      value={{
        detectedCountry,
        detectedCountryName,
        detectedCountryFlag,
        selectedCountry,
        selectedCountryName,
        selectedCountryFlag,
        isWorldwide,
        setCountry,
        setWorldwide,
        resetToDetected,
        isLoading,
      }}
    >
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = useContext(CountryContext);
  if (context === undefined) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
}
