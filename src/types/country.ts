export interface Country {
  // Identification
  code: string; // ISO 3166-1 alpha-2 (2 letters)
  iso3: string; // ISO 3166-1 alpha-3 (3 letters)
  numericCode: number; // ISO 3166-1 numeric

  // Names
  name: string;
  officialName: string;
  nativeName: string;

  // Display
  flag: string; // Emoji flag
  emoji: string;
  flagSvgUrl: string;

  // Location
  region: string;
  subregion: string;
  continent: string;
  capital: string;

  // Currency
  currencyCode: string;
  currencyName: string;
  currencySymbol: string;

  // Contact
  phoneCode: string;
  tld: string;
  timezone: string[];

  // Platform settings
  isPopular: boolean;
  isSupported: boolean;
  displayOrder: number;

  // Demographics
  population: number;
  areaKm2: number;
  languages: string[];
}