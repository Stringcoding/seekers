// types/profile.ts

export interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  timezone: string | null;
  experience_level: string | null;
  current_occupation: string | null;
  employer: string | null;
  highest_education: string | null;
  field_of_study: string | null;
  school: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  resume_url: string | null;
  languages: string[];
  skills: string[];
  interests: string[];
  opt_in_talent_pool: boolean;
  is_public: boolean;
  is_verified: boolean;
  email_notifications: boolean;
  job_alerts: boolean;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
  role: string;
}

export interface ProfileStats {
  total_applications: number;
  total_saved_jobs: number;
  total_certificates: number;
  profile_completion: number;
  experience_years: number;
  skills_count: number;
  languages_count: number;
}

export type ProfileFormData = Omit<Profile, 'id' | 'created_at' | 'updated_at' | 'last_active_at' | 'is_verified' | 'role'>;