export interface JobEligibility {
  jobId: string;
  eligibleCountries: string[];
  isWorldwide: boolean;
  isEligibleForUser: boolean;
  matchScore?: number;
} 

export interface EligibilityCheckResult {
  eligible: boolean;
  matchType: 'country' | 'worldwide' | 'unknown' | 'none';
  eligibleCountries: string[];
}
