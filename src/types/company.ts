export interface Company {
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
}
