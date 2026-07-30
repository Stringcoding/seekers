// hooks/use-country.ts
'use client';

import { useState, useEffect } from 'react';

interface CountryData {
  code: string;
  name: string;
  flag: string;
}

export function useCountry() {
  const [country, setCountry] = useState<CountryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function detectCountry() {
      try {
        // Try multiple free APIs for redundancy
        const apis = [
          'https://freegeoip.app/json/',
          'https://ipapi.co/json/',
          'https://ip-api.com/json/'
        ];
        
        let data = null;
        for (const api of apis) {
          try {
            const response = await fetch(api);
            if (response.ok) {
              data = await response.json();
              break;
            }
          } catch {
            continue;
          }
        }
        
        if (data) {
          setCountry({
            code: data.country_code || data.countryCode || 'US',
            name: data.country_name || data.country || 'United States',
            flag: getFlagEmoji(data.country_code || data.countryCode || 'US'),
          });
        } else {
          // Fallback to browser's locale
          const locale = navigator.language;
          const parts = locale.split('-');
          const code = parts.length > 1 ? parts[1] : 'US';
          setCountry({
            code,
            name: getCountryName(code),
            flag: getFlagEmoji(code),
          });
        }
      } catch (error) {
        console.error('Error detecting country:', error);
        // Default fallback
        setCountry({
          code: 'US',
          name: 'United States',
          flag: '🇺🇸',
        });
      } finally {
        setLoading(false);
      }
    }

    detectCountry();
  }, []);

  return { country, loading };
}

// Helper function to get flag emoji
function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

function getCountryName(code: string): string {
  const countryMap: Record<string, string> = {
    'US': 'United States',
    'GB': 'United Kingdom',
    'CA': 'Canada',
    // ... add more countries as needed
  };
  return countryMap[code] || code;
}