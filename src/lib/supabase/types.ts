export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          website_url: string | null;
          referral_program: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      jobs: {
        Row: {
          id: string;
          company_id: string | null;
          title: string;
          slug: string;
          description: string | null;
          requirements: string | null;
          responsibilities: string | null;
          benefits: string | null;
          location: string | null;
          is_remote: boolean;
          countries: string[] | null;
          employment_type: string;
          salary_min: number | null;
          salary_max: number | null;
          salary_currency: string;
          salary_type: string;
          experience_level: string;
          application_url: string | null;
          referral_url: string | null;
          reference_id: string | null;
          is_featured: boolean;
          is_active: boolean;
          expires_at: string | null;
          posted_at: string;
          updated_at: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          country: string | null;
          timezone: string | null;
          experience_level: string | null;
          current_occupation: string | null;
          employer: string | null;
          highest_education: string | null;
          field_of_study: string | null;
          school: string | null;
          languages: any;
          linkedin_url: string | null;
          bio: string | null;
          resume_url: string | null;
          opt_in_talent_pool: boolean;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
};
