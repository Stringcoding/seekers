// Location Logic (Respecting Database Constraints)
    ...(job.is_worldwide
      ? {
          jobLocationType: 'TELECOMMUTE',
          // Because the DB blocks countries for worldwide jobs, 
          // we must provide a generic physical location to satisfy Google.
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Global',
              addressCountry: 'US', // Using the platform's primary country as HQ
            },
          },
        }
      : job.is_remote
        ? {
            jobLocationType: 'TELECOMMUTE',
            ...(job.countries.length > 0
              ? {
                  applicantLocationRequirements: job.countries.map((code) => ({
                    '@type': 'Country',
                    name: formatCountryForSchema(code),
                  })),
                }
              : {}), // If remote but no countries listed, leave it blank
          }
        : (job.location && job.countries[0]
            ? {
                jobLocation: {
                  '@type': 'Place',
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: job.location,
                    addressCountry: job.countries[0],
                  },
                },
              }
            : {})),
