export interface Job {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description: string | null;
  requirements: string | null;
  responsibilities: string | null;
  benefits: string | null;
  location: string | null;
  is_remote: boolean;
  countries: string[] | null;
  employment_type: 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance';
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  salary_type: 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task';
  experience_level: 'entry' | 'mid' | 'senior' | 'lead' | 'director';
  application_url: string | null;
  referral_url: string | null;
  reference_id: string | null;
  is_featured: boolean;
  is_active: boolean;
  expires_at: string | null;
  posted_at: string;
  updated_at: string;
}
