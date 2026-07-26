export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  parent_id: string | null;
  is_active: boolean;
  created_at: string;
  children?: Category[];
}
