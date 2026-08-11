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

export function getCountryByCode(code: string) {
  return COUNTRIES.find((c) => c.code === code) || null;
}

export function getSupportedCountries() {
  return COUNTRIES.filter((c) => c.isSupported !== false);
}

export function getPopularCountries() {
  return COUNTRIES.filter((c) => c.isPopular).sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
  );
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
    FR: 'france',
    MX: 'mexico',
    IT: 'italy',
    ES: 'spain',
    PT: 'portugal',
    NL: 'netherlands',
    SE: 'sweden',
    NO: 'norway',
    DK: 'denmark',
    FI: 'finland',
    IE: 'ireland',
    CH: 'switzerland',
    AT: 'austria',
    BE: 'belgium',
    PL: 'poland',
    RO: 'romania',
    HU: 'hungary',
    CZ: 'czech-republic',
    GR: 'greece',
    JP: 'japan',
    KR: 'south-korea',
    SG: 'singapore',
    MY: 'malaysia',
    TH: 'thailand',
    VN: 'vietnam',
    ID: 'indonesia',
    PK: 'pakistan',
    BD: 'bangladesh',
    LK: 'sri-lanka',
    AE: 'uae',
    SA: 'saudi-arabia',
    IL: 'israel',
    TR: 'turkey',
    AR: 'argentina',
    CO: 'colombia',
    CL: 'chile',
    PE: 'peru',
    UY: 'uruguay',
    PY: 'paraguay',
    EC: 'ecuador',
    BO: 'bolivia',
    VE: 'venezuela',
    NZ: 'new-zealand',
  };

  return slugMap[code] || code.toLowerCase();
}

export function getCountryBySlug(slug: string): any {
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
    france: 'FR',
    mexico: 'MX',
    italy: 'IT',
    spain: 'ES',
    portugal: 'PT',
    netherlands: 'NL',
    sweden: 'SE',
    norway: 'NO',
    denmark: 'DK',
    finland: 'FI',
    ireland: 'IE',
    switzerland: 'CH',
    austria: 'AT',
    belgium: 'BE',
    poland: 'PL',
    romania: 'RO',
    hungary: 'HU',
    'czech-republic': 'CZ',
    greece: 'GR',
    japan: 'JP',
    'south-korea': 'KR',
    singapore: 'SG',
    malaysia: 'MY',
    thailand: 'TH',
    vietnam: 'VN',
    indonesia: 'ID',
    pakistan: 'PK',
    bangladesh: 'BD',
    'sri-lanka': 'LK',
    uae: 'AE',
    'saudi-arabia': 'SA',
    israel: 'IL',
    turkey: 'TR',
    argentina: 'AR',
    colombia: 'CO',
    chile: 'CL',
    peru: 'PE',
    uruguay: 'UY',
    paraguay: 'PY',
    ecuador: 'EC',
    bolivia: 'BO',
    venezuela: 'VE',
    'new-zealand': 'NZ',
  };

  const code = slugToCode[slug.toLowerCase()] || slug.toUpperCase();
  return getCountryByCode(code);
}