// lib/utils/country.ts

/**
 * Get the user's country from their IP address using a geolocation API
 * This is server-side compatible for Server Components
 */
export async function getUserCountry(): Promise<string> {
  try {
    // Option 1: Use freegeoip.app (free, no API key needed)
    const response = await fetch('https://freegeoip.app/json/', {
      headers: {
        'Accept': 'application/json',
      },
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch country');
    }
    
    const data = await response.json();
    return data.country_code || 'US'; // Fallback to US
  } catch (error) {
    console.error('Error detecting country:', error);
    
    // Option 2: Fallback to Cloudflare's header (if using Cloudflare)
    // Use with edge functions or middleware
    
    return 'US'; // Fallback
  }
}

/**
 * Get full country name from country code
 */
export function getCountryName(countryCode: string): string {
  const countryMap: Record<string, string> = {
    'US': 'United States',
    'GB': 'United Kingdom',
    'CA': 'Canada',
    'AU': 'Australia',
    'DE': 'Germany',
    'FR': 'France',
    'IN': 'India',
    'NG': 'Nigeria',
    'KE': 'Kenya',
    'ZA': 'South Africa',
    'BR': 'Brazil',
    'MX': 'Mexico',
    'JP': 'Japan',
    'CN': 'China',
    'SG': 'Singapore',
    'NZ': 'New Zealand',
    'IE': 'Ireland',
    'NL': 'Netherlands',
    'SE': 'Sweden',
    'NO': 'Norway',
    'DK': 'Denmark',
    'FI': 'Finland',
    'ES': 'Spain',
    'IT': 'Italy',
    'PT': 'Portugal',
    'PL': 'Poland',
    'CZ': 'Czech Republic',
    'AT': 'Austria',
    'CH': 'Switzerland',
    'BE': 'Belgium',
    'LU': 'Luxembourg',
    'PH': 'Philippines',
    'EG': 'Egypt',
    'GH': 'Ghana',
    'UG': 'Uganda',
    'TZ': 'Tanzania',
    'ZW': 'Zimbabwe',
    'PK': 'Pakistan',
    'BD': 'Bangladesh',
    'VN': 'Vietnam',
    'TH': 'Thailand',
    'MY': 'Malaysia',
    'ID': 'Indonesia',
    'AE': 'UAE',
    'SA': 'Saudi Arabia',
    'IL': 'Israel',
    'TR': 'Turkey',
    'MA': 'Morocco',
    'TN': 'Tunisia',
    'DZ': 'Algeria',
    'AR': 'Argentina',
    'CL': 'Chile',
    'CO': 'Colombia',
    'PE': 'Peru',
    'UY': 'Uruguay',
    'PY': 'Paraguay',
    'BO': 'Bolivia',
    'EC': 'Ecuador',
    'VE': 'Venezuela',
    'CR': 'Costa Rica',
    'PA': 'Panama',
    'GT': 'Guatemala',
    'HN': 'Honduras',
    'NI': 'Nicaragua',
    'SV': 'El Salvador',
    'DO': 'Dominican Republic',
    'PR': 'Puerto Rico',
    'CU': 'Cuba',
    'JM': 'Jamaica',
    'TT': 'Trinidad and Tobago',
    'BS': 'Bahamas',
    'BB': 'Barbados',
    'LC': 'Saint Lucia',
    'VC': 'Saint Vincent and the Grenadines',
    'GD': 'Grenada',
    'DM': 'Dominica',
    'KN': 'Saint Kitts and Nevis',
    'AG': 'Antigua and Barbuda',
  };
  
  return countryMap[countryCode] || countryCode;
}

/**
 * Get flag emoji for a country code
 */
export function getCountryFlag(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}