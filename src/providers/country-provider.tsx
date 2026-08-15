'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
} from 'react';
import { getDetectedCountry } from '@/lib/actions/country/get-detected-country';
// ✅ FIXED: Import from the correct file
import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import { setCountryPreference } from '@/lib/actions/country/set-country-preference';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { COUNTRIES } from '@/lib/constants/countries';

// ============================================================
// TYPES
// ============================================================

interface CountryContextType {
  // Detected (IP-based)
  detectedCountry: string;
  detectedCountryName: string;
  detectedCountryFlag: string;

  // Selected (User preference)
  selectedCountry: string;
  selectedCountryName: string;
  selectedCountryFlag: string;
  isWorldwide: boolean;

  // Resolution info
  resolutionSource: 'ip' | 'cookie' | 'profile' | 'manual' | 'fallback';

  // Actions
  setCountry: (countryCode: string) => Promise<void>;
  setWorldwide: () => Promise<void>;
  resetToDetected: () => Promise<void>;
  refreshCountry: () => Promise<void>;

  // State
  isLoading: boolean;
  error: Error | null;
}

// ============================================================
// CONTEXT
// ============================================================

const CountryContext = createContext<CountryContextType | undefined>(
  undefined
);

// ============================================================
// PROVIDER
// ============================================================

export function CountryProvider({ children }: { children: ReactNode }) {
  // ============================================================
  // State
  // ============================================================

  // Detected country (from IP)
  const [detectedCountry, setDetectedCountry] = useState('US');
  const [detectedCountryName, setDetectedCountryName] =
    useState('United States');
  const [detectedCountryFlag, setDetectedCountryFlag] = useState('🇺🇸');

  // Selected country (user preference)
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [selectedCountryName, setSelectedCountryName] =
    useState('United States');
  const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇺🇸');
  const [isWorldwide, setIsWorldwide] = useState(false);

  // Resolution tracking
  const [resolutionSource, setResolutionSource] = useState<
    'ip' | 'cookie' | 'profile' | 'manual' | 'fallback'
  >('fallback');

  // State
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Refs to prevent race conditions
  const isInitialized = useRef(false);
  const isSettingCountry = useRef(false);
  const fetchedRef = useRef(false); // ✅ Added to prevent double init

  // ============================================================
  // Internal Helpers
  // ============================================================

  const applyCountrySelection = useCallback(
    (
      code: string,
      source: 'ip' | 'cookie' | 'profile' | 'manual' | 'fallback'
    ) => {
      const name = getCountryName(code) || code;
      const flag = getCountryFlag(code) || '🌍';

      setSelectedCountry(code);
      setSelectedCountryName(name);
      setSelectedCountryFlag(flag);
      setIsWorldwide(code === 'WW');
      setResolutionSource(source);
    },
    []
  );

  const applyDetectedCountry = useCallback(
    (code: string, name: string, flag: string) => {
      setDetectedCountry(code);
      setDetectedCountryName(name);
      setDetectedCountryFlag(flag);
    },
    []
  );

  // ============================================================
  // Initialize Country - Priority Order
  // ============================================================

  const initializeCountry = useCallback(async () => {
    if (isInitialized.current) return;

    try {
      setIsLoading(true);
      setError(null);

      // ============================================================
      // STEP 1: Get detected country from IP
      // ============================================================
      let detected;
      try {
        detected = await getDetectedCountry();
        applyDetectedCountry(detected.code, detected.name, detected.flag);
      } catch (detectError) {
        console.warn('⚠️ IP detection failed, using fallback:', detectError);
        detected = { code: 'US', name: 'United States', flag: '🇺🇸' };
        applyDetectedCountry('US', 'United States', '🇺🇸');
      }

      // ============================================================
      // STEP 2: Get saved preference (cookie or profile)
      // ============================================================
      let preference;
      try {
        preference = await getCountryPreference();
      } catch (prefError) {
        console.warn('⚠️ Failed to get preference:', prefError);
        preference = null;
      }

      // ============================================================
      // STEP 3: Apply priority hierarchy
      // ============================================================
      // Priority 1: Manual selection (saved in profile/cookie)
      // Priority 2: Detected country (IP)
      // Priority 3: Fallback to US

      if (preference) {
        // User has a saved preference
        if (preference.isWorldwide || preference.countryCode === 'WW') {
          // Priority 1a: Worldwide preference
          applyCountrySelection('WW', 'profile');
        } else if (preference.countryCode) {
          // Priority 1b: Specific country preference
          applyCountrySelection(preference.countryCode, 'profile');
        } else {
          // Priority 2: Use detected country
          applyCountrySelection(detected.code, 'ip');
        }
      } else {
        // No preference found
        // Priority 2: Use detected country
        applyCountrySelection(detected.code, 'ip');
      }

      isInitialized.current = true;
    } catch (err) {
      console.error('❌ Country initialization error:', err);
      setError(err instanceof Error ? err : new Error('Failed to initialize country'));

      // Emergency fallback
      applyCountrySelection('US', 'fallback');
      applyDetectedCountry('US', 'United States', '🇺🇸');
    } finally {
      setIsLoading(false);
    }
  }, [applyCountrySelection, applyDetectedCountry]);

  // ============================================================
  // Effects - ✅ FIXED with setTimeout to break sync chain
  // ============================================================

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      
      // ✅ Use setTimeout to break synchronous state update chain
      const timer = setTimeout(() => {
        initializeCountry();
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [initializeCountry]);

  // ============================================================
  // Public Actions
  // ============================================================

  /**
   * Set country manually (user selection)
   */
  const setCountry = useCallback(
    async (countryCode: string) => {
      // Prevent race conditions
      if (isSettingCountry.current) return;
      isSettingCountry.current = true;

      try {
        // Validate country code
        const countryExists = COUNTRIES.some((c) => c.code === countryCode);
        if (!countryExists && countryCode !== 'WW') {
          console.warn(`⚠️ Country code "${countryCode}" not found, using fallback`);
          const fallbackCode = 'US';
          applyCountrySelection(fallbackCode, 'manual');
          await setCountryPreference(fallbackCode);
          return;
        }

        // Apply selection
        applyCountrySelection(countryCode, 'manual');

        // Save preference (async, don't block UI)
        await setCountryPreference(countryCode);
      } catch (err) {
        console.error('❌ Error setting country:', err);
        setError(err instanceof Error ? err : new Error('Failed to set country'));
      } finally {
        isSettingCountry.current = false;
      }
    },
    [applyCountrySelection]
  );

  /**
   * Set to Worldwide mode
   */
  const setWorldwide = useCallback(async () => {
    if (isSettingCountry.current) return;
    isSettingCountry.current = true;

    try {
      applyCountrySelection('WW', 'manual');
      await setCountryPreference('WW');
    } catch (err) {
      console.error('❌ Error setting worldwide:', err);
      setError(err instanceof Error ? err : new Error('Failed to set worldwide'));
    } finally {
      isSettingCountry.current = false;
    }
  }, [applyCountrySelection]);

  /**
   * Reset to detected country (IP-based)
   */
  const resetToDetected = useCallback(async () => {
    if (isSettingCountry.current) return;
    isSettingCountry.current = true;

    try {
      // Get fresh detection
      const detected = await getDetectedCountry();
      applyDetectedCountry(detected.code, detected.name, detected.flag);
      applyCountrySelection(detected.code, 'ip');

      // Save preference
      await setCountryPreference(detected.code);
    } catch (err) {
      console.error('❌ Error resetting to detected country:', err);
      setError(err instanceof Error ? err : new Error('Failed to reset country'));
    } finally {
      isSettingCountry.current = false;
    }
  }, [applyCountrySelection, applyDetectedCountry]);

  /**
   * Refresh country (re-fetch detection and preference)
   */
  const refreshCountry = useCallback(async () => {
    isInitialized.current = false;
    fetchedRef.current = false; // ✅ Reset both refs
    await initializeCountry();
  }, [initializeCountry]);

  // ============================================================
  // Context Value
  // ============================================================

  const value: CountryContextType = {
    // Detected
    detectedCountry,
    detectedCountryName,
    detectedCountryFlag,

    // Selected
    selectedCountry,
    selectedCountryName,
    selectedCountryFlag,
    isWorldwide,

    // Resolution info
    resolutionSource,

    // Actions
    setCountry,
    setWorldwide,
    resetToDetected,
    refreshCountry,

    // State
    isLoading,
    error,
  };

  return (
    <CountryContext.Provider value={value}>
      {children}
    </CountryContext.Provider>
  );
}

// ============================================================
// HOOK
// ============================================================

export function useCountry() {
  const context = useContext(CountryContext);

  if (context === undefined) {
    throw new Error('useCountry must be used within a CountryProvider');
  }

  return context;
}

// ============================================================
// OPTIONAL: useCountrySafe (returns null instead of throwing)
// ============================================================

export function useCountrySafe() {
  return useContext(CountryContext);
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default CountryProvider;