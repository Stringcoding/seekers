export const countryConfig = {
  // Default country when detection fails
  defaultCountry: 'US',

  // Whether to show worldwide jobs by default
  showWorldwideByDefault: true,

  // Number of jobs to show in country section
  countryJobsLimit: 8,

  // Number of jobs to show in worldwide section
  worldwideJobsLimit: 4,

  // Number of trending jobs to show
  trendingJobsLimit: 6,

  // Cache duration for country detection (seconds)
  detectionCacheDuration: 3600,

  // Popular countries to show in quick switcher
  popularCountries: ['NG', 'US', 'GB', 'CA', 'IN', 'KE', 'GH', 'ZA', 'AU', 'DE'],

  // Whether to show country flags in job cards
  showFlagsInJobCards: true,

  // Whether to show eligibility badges in job cards
  showEligibilityBadges: true,

  // Country-specific SEO titles
  seo: {
    titleTemplate: '%s AI Jobs | AI Seeker',
    descriptionTemplate: 'Find AI training, data annotation, and remote AI jobs in %s. %d opportunities available.',
  },
};
