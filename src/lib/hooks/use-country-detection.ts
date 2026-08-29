import { useCountry } from '@/providers/country-provider';
interface CountryDetectionResult {
  detectedCountry: string;
  detectedCountryName: string;
  detectedCountryFlag: string;
  isLoading: boolean;
  error: Error | null;
}
/**
 * Provides the currently detected country information.
 *
 * Country detection itself is handled by CountryProvider.
 * This hook intentionally contains no duplicate detection logic
 * or local loading/error state.
 */
export function useCountryDetection(): CountryDetectionResult {
  const {
    detectedCountry,
    detectedCountryName,
    detectedCountryFlag,
    isLoading,
    error,
  } = useCountry();
  return {
    detectedCountry,
    detectedCountryName,
    detectedCountryFlag,
    isLoading,
    error,
  };
}