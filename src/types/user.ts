export interface Profile {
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
  languages: Language[] | null;
  linkedin_url: string | null;
  bio: string | null;
  resume_url: string | null;
  opt_in_talent_pool: boolean;
  created_at: string;
  updated_at: string;
}

export interface Language {
  language: string;
  fluency: 'basic' | 'conversational' | 'fluent' | 'native';
}

