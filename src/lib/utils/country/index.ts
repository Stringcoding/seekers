import { COUNTRIES } from '@/lib/constants/countries';

export function getCountryName(code: string): string | null {
  const country = COUNTRIES.find((c) => c.code === code);
  return country?.name || null;
}

export function getCountryFlag(code: string): string | null {
  const country = COUNTRIES.find((c) => c.code === code);
  return country?.flag || null;
}

export function getCountryCurrency(code: string): string | null {
  const country = COUNTRIES.find((c) => c.code === code);
  return country?.currency || null;
}

export function getCountryPhoneCode(code: string): string | null {
  const country = COUNTRIES.find((c) => c.code === code);
  return country?.phoneCode || null;
}

export function getSupportedCountries() {
  return COUNTRIES.filter((c) => c.isSupported !== false);
}

export function getPopularCountries() {
  return COUNTRIES.filter((c) => c.isPopular).sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
  );
}

export function getCountryByCode(code: string) {
  return COUNTRIES.find((c) => c.code === code) || null;
}

export function getCountryBySlug(slug: string) {
  const slugToCode: Record<string, string> = {
    nigeria: 'NG',
    'united-states': 'US',
    usa: 'US',
    'united-kingdom': 'GB',
    uk: 'GB',
    canada: 'CA',
    india: 'IN',
    kenya: 'KE',
    ghana: 'GH',
    'south-africa': 'ZA',
    australia: 'AU',
    germany: 'DE',
    philippines: 'PH',
    brazil: 'BR',
  };

  const code = slugToCode[slug.toLowerCase()] || slug.toUpperCase();
  return getCountryByCode(code);
}

export function getCountrySlug(code: string): string {
  const slugMap: Record<string, string> = {
    NG: 'nigeria',
    US: 'united-states',
    GB: 'united-kingdom',
    CA: 'canada',
    IN: 'india',
    KE: 'kenya',
    GH: 'ghana',
    ZA: 'south-africa',
    AU: 'australia',
    DE: 'germany',
    PH: 'philippines',
    BR: 'brazil',
  };

  return slugMap[code] || code.toLowerCase();
}
