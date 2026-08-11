import { useEffect, useState } from 'react';
import { useCountry } from '@/providers/country-provider';

interface CountryDetectionResult {
  detectedCountry: string;
  detectedCountryName: string;
  detectedCountryFlag: string;
  isLoading: boolean;
  error: Error | null;
}

export function useCountryDetection(): CountryDetectionResult {
  const { detectedCountry, detectedCountryName, detectedCountryFlag } = useCountry();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const detectCountry = async () => {
      try {
        // IP detection handled by provider
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Country detection failed'));
        setIsLoading(false);
      }
    };

    detectCountry();
  }, []);

  return {
    detectedCountry: detectedCountry || 'US',
    detectedCountryName: detectedCountryName || 'United States',
    detectedCountryFlag: detectedCountryFlag || '🇺🇸',
    isLoading,
    error,
  };
}
