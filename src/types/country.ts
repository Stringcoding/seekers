export interface Country {
  code: string;
  name: string;
  flag: string;
  currency?: string;
  phoneCode?: string;
  isPopular?: boolean;
  isSupported?: boolean;
  displayOrder?: number;
}

export interface CountryPreference {
  userId?: string;
  countryCode: string;
  isWorldwide: boolean;
  source: 'ip' | 'manual' | 'saved' | 'profile';
  lastUpdated: Date;
}

export interface CountryStats {
  countryCode: string;
  totalJobs: number;
  featuredJobs: number;
  remoteJobs: number;
  oneTimeGigs?: number;
  contractJobs?: number;
  fullTimeJobs?: number;
  totalCompanies: number;
  newToday: number;
  categories?: {
    categoryId: string;
    count: number;
  }[];
  companies?: {
    companyId: string;
    count: number;
  }[];
}
