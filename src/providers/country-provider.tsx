'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { getDetectedCountry } from '@/lib/actions/country/get-detected-country';
import { getCountryPreference } from '@/lib/actions/country/get-country-preference';
import { setCountryPreference } from '@/lib/actions/country/set-country-preference';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';
import { COUNTRIES } from '@/lib/constants/countries';

// ============================================================
// TYPES
// ============================================================

type ResolutionSource =
  | 'ip'
  | 'cookie'
  | 'profile'
  | 'manual'
  | 'fallback';

interface CountryContextType {
  // Detected country (IP-based)
  detectedCountry: string;
  detectedCountryName: string;
  detectedCountryFlag: string;

  // Selected country (user preference)
  selectedCountry: string;
  selectedCountryName: string;
  selectedCountryFlag: string;
  isWorldwide: boolean;

  // Resolution information
  resolutionSource: ResolutionSource;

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

export function CountryProvider({
  children,
}: {
  children: ReactNode;
}) {
  // ============================================================
  // DETECTED COUNTRY
  // ============================================================

  const [detectedCountry, setDetectedCountry] = useState('');
  const [detectedCountryName, setDetectedCountryName] = useState('');
  const [detectedCountryFlag, setDetectedCountryFlag] = useState('');

  // ============================================================
  // SELECTED COUNTRY
  // ============================================================

  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCountryName, setSelectedCountryName] = useState('');
  const [selectedCountryFlag, setSelectedCountryFlag] = useState('');
  const [isWorldwide, setIsWorldwide] = useState(false);

  // ============================================================
  // RESOLUTION
  // ============================================================

  const [resolutionSource, setResolutionSource] =
    useState<ResolutionSource>('fallback');

  // ============================================================
  // STATE
  // ============================================================

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // ============================================================
  // REFS
  // ============================================================

  /**
   * Prevents the initial effect from starting initialization twice.
   *
   * React Strict Mode can execute effects more than once during
   * development. This keeps initialization idempotent.
   */
  const hasInitialized = useRef(false);

  /**
   * Prevents multiple country mutations from running simultaneously.
   */
  const isSettingCountry = useRef(false);

  /**
   * Used to invalidate stale initialization requests.
   *
   * Example:
   * Request A starts
   * Request B starts
   * Request A finishes after Request B
   *
   * Request A must not overwrite Request B's state.
   */
  const initializationId = useRef(0);

  // ============================================================
  // INTERNAL HELPERS
  // ============================================================

  const applyCountrySelection = useCallback(
    (
      code: string,
      source: ResolutionSource
    ) => {
      const normalizedCode = code.toUpperCase();

      const worldwide = normalizedCode === 'WW';

      const name = worldwide
        ? 'Worldwide'
        : getCountryName(normalizedCode) || normalizedCode;

      const flag = worldwide
        ? '🌍'
        : getCountryFlag(normalizedCode) || '🌍';

      setSelectedCountry(normalizedCode);
      setSelectedCountryName(name);
      setSelectedCountryFlag(flag);
      setIsWorldwide(worldwide);
      setResolutionSource(source);
    },
    []
  );

  const applyDetectedCountry = useCallback(
    (
      code: string,
      name: string,
      flag: string
    ) => {
      const normalizedCode = code.toUpperCase();

      setDetectedCountry(normalizedCode);
      setDetectedCountryName(
        name || getCountryName(normalizedCode) || normalizedCode
      );
      setDetectedCountryFlag(
        flag || getCountryFlag(normalizedCode) || '🌍'
      );
    },
    []
  );

  // ============================================================
  // INITIALIZE COUNTRY
  // ============================================================

  const initializeCountry = useCallback(async () => {
    const currentInitializationId = ++initializationId.current;

    try {
      setIsLoading(true);
      setError(null);

      // ========================================================
      // STEP 1: DETECT COUNTRY FROM IP
      // ========================================================

      let detected: {
        code: string;
        name: string;
        flag: string;
      };

      try {
        detected = await getDetectedCountry();

        // Ignore stale request
        if (
          currentInitializationId !== initializationId.current
        ) {
          return;
        }

        if (!detected?.code) {
          throw new Error('Country detection returned no country code');
        }

        applyDetectedCountry(
          detected.code,
          detected.name,
          detected.flag
        );
      } catch (detectError) {
        console.warn(
          'Country IP detection failed:',
          detectError
        );

        /**
         * Do NOT pretend the user is in the US.
         *
         * Empty country means "unknown".
         * The application can then decide whether to show
         * worldwide results or ask the user to select a country.
         */
        detected = {
          code: '',
          name: '',
          flag: '🌍',
        };

        if (
          currentInitializationId !== initializationId.current
        ) {
          return;
        }

        applyDetectedCountry('', '', '🌍');
      }

      // ========================================================
      // STEP 2: GET SAVED COUNTRY PREFERENCE
      // ========================================================

      let preference: Awaited<
        ReturnType<typeof getCountryPreference>
      > = null;

      try {
        preference = await getCountryPreference();
      } catch (preferenceError) {
        console.warn(
          'Failed to retrieve country preference:',
          preferenceError
        );

        preference = null;
      }

      // Ignore stale request
      if (
        currentInitializationId !== initializationId.current
      ) {
        return;
      }

      // ========================================================
      // STEP 3: RESOLVE FINAL COUNTRY
      // ========================================================

      /**
       * Priority:
       *
       * 1. Saved user preference
       * 2. Detected IP country
       * 3. Worldwide fallback
       *
       * We intentionally do NOT default to the US.
       */

      if (preference?.isWorldwide || preference?.countryCode === 'WW') {
        applyCountrySelection('WW', 'profile');
      } else if (preference?.countryCode) {
        const preferenceCode =
          preference.countryCode.toUpperCase();

        const countryExists = COUNTRIES.some(
          (country) => country.code === preferenceCode
        );

        if (countryExists) {
          applyCountrySelection(
            preferenceCode,
            'profile'
          );
        } else {
          console.warn(
            `Saved country code "${preferenceCode}" is invalid.`
          );

          if (detected.code) {
            applyCountrySelection(
              detected.code,
              'ip'
            );
          } else {
            applyCountrySelection(
              'WW',
              'fallback'
            );
          }
        }
      } else if (detected.code) {
        applyCountrySelection(
          detected.code,
          'ip'
        );
      } else {
        /**
         * If both IP detection and saved preference fail,
         * Worldwide is safer than assuming a country.
         */
        applyCountrySelection(
          'WW',
          'fallback'
        );
      }

      hasInitialized.current = true;
    } catch (err) {
      if (
        currentInitializationId !== initializationId.current
      ) {
        return;
      }

      const normalizedError =
        err instanceof Error
          ? err
          : new Error('Failed to initialize country');

      console.error(
        'Country initialization error:',
        normalizedError
      );

      setError(normalizedError);

      /**
       * Emergency fallback.
       *
       * Worldwide is intentionally used instead of US because
       * country detection has failed.
       */
      applyCountrySelection(
        'WW',
        'fallback'
      );
    } finally {
      if (
        currentInitializationId === initializationId.current
      ) {
        setIsLoading(false);
      }
    }
  }, [
    applyCountrySelection,
    applyDetectedCountry,
  ]);

  // ============================================================
  // INITIALIZATION EFFECT
  // ============================================================

  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }

    hasInitialized.current = true;

    void initializeCountry();
  }, [initializeCountry]);

  // ============================================================
  // SET COUNTRY MANUALLY
  // ============================================================

  const setCountry = useCallback(
    async (countryCode: string) => {
      if (isSettingCountry.current) {
        return;
      }

      const normalizedCode =
        countryCode.trim().toUpperCase();

      // ========================================================
      // VALIDATE
      // ========================================================

      const countryExists = COUNTRIES.some(
        (country) => country.code === normalizedCode
      );

      if (
        !countryExists &&
        normalizedCode !== 'WW'
      ) {
        const validationError = new Error(
          `Invalid country code: ${normalizedCode}`
        );

        console.warn(
          validationError.message
        );

        setError(validationError);

        return;
      }

      isSettingCountry.current = true;

      try {
        // Clear previous action error
        setError(null);

        // ======================================================
        // APPLY IMMEDIATELY
        // ======================================================

        applyCountrySelection(
          normalizedCode,
          'manual'
        );

        // ======================================================
        // PERSIST
        // ======================================================

        await setCountryPreference(
          normalizedCode
        );
      } catch (err) {
        const normalizedError =
          err instanceof Error
            ? err
            : new Error(
                'Failed to set country'
              );

        console.error(
          'Error setting country:',
          normalizedError
        );

        setError(normalizedError);

        /**
         * The UI has already been updated optimistically.
         * The persisted preference may fail, but we don't
         * unexpectedly revert the user's selection.
         */
      } finally {
        isSettingCountry.current = false;
      }
    },
    [applyCountrySelection]
  );

  // ============================================================
  // SET WORLDWIDE
  // ============================================================

  const setWorldwide = useCallback(
    async () => {
      if (isSettingCountry.current) {
        return;
      }

      isSettingCountry.current = true;

      try {
        setError(null);

        // Apply immediately
        applyCountrySelection(
          'WW',
          'manual'
        );

        // Persist preference
        await setCountryPreference('WW');
      } catch (err) {
        const normalizedError =
          err instanceof Error
            ? err
            : new Error(
                'Failed to set worldwide'
              );

        console.error(
          'Error setting worldwide:',
          normalizedError
        );

        setError(normalizedError);
      } finally {
        isSettingCountry.current = false;
      }
    },
    [applyCountrySelection]
  );

  // ============================================================
  // RESET TO DETECTED COUNTRY
  // ============================================================

  const resetToDetected = useCallback(
    async () => {
      if (isSettingCountry.current) {
        return;
      }

      isSettingCountry.current = true;

      try {
        setError(null);

        const detected =
          await getDetectedCountry();

        if (!detected?.code) {
          throw new Error(
            'Unable to detect your country'
          );
        }

        const normalizedCode =
          detected.code.toUpperCase();

        // Update detected country
        applyDetectedCountry(
          normalizedCode,
          detected.name,
          detected.flag
        );

        // Update selected country
        applyCountrySelection(
          normalizedCode,
          'ip'
        );

        // Persist detected country as the user's
        // new preference
        await setCountryPreference(
          normalizedCode
        );
      } catch (err) {
        const normalizedError =
          err instanceof Error
            ? err
            : new Error(
                'Failed to reset country'
              );

        console.error(
          'Error resetting country:',
          normalizedError
        );

        setError(normalizedError);
      } finally {
        isSettingCountry.current = false;
      }
    },
    [
      applyCountrySelection,
      applyDetectedCountry,
    ]
  );

  // ============================================================
  // REFRESH COUNTRY
  // ============================================================

  const refreshCountry = useCallback(
    async () => {
      /**
       * Incrementing initializationId invalidates any
       * currently running initialization request.
       */
      hasInitialized.current = false;

      await initializeCountry();
    },
    [initializeCountry]
  );

  // ============================================================
  // CONTEXT VALUE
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

    // Resolution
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

export function useCountry(): CountryContextType {
  const context = useContext(CountryContext);

  if (context === undefined) {
    throw new Error(
      'useCountry must be used within a CountryProvider'
    );
  }

  return context;
}

// ============================================================
// SAFE HOOK
// ============================================================

export function useCountrySafe():
  | CountryContextType
  | undefined {
  return useContext(CountryContext);
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default CountryProvider;