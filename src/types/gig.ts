export interface Gig {
  id: string;
  title: string;
  slug: string;
  company_id: string;
  description: string | null;
  payment: string | null;
  duration: string | null;
  requirements: string | null;
  is_active: boolean;
  expires_at: string | null;
  posted_at: string;
  updated_at: string;
}
