// src/app/(public)/blog/[slug]/types.ts
//
// Shared types for the blog detail page.

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author_id: string | null;
  read_time: number | null;
  views: number;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  tags: string[];
  category: string;
  post_type: 'blog' | 'guide' | 'case_study' | 'news';
  meta_description: string | null;
  featured_image_alt: string | null;

  // Joined author info
  author_name?: string;
  author_avatar?: string;
  author_role?: string;
  author_bio?: string;
  is_admin_author?: boolean;

  // Counts
  comment_count?: number;
  like_count?: number;
}

export interface RelatedPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  published_at: string | null;
  views: number;
  read_time: number | null;
  tags: string[];
}

export interface Comment {
  id: string;
  content: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  created_at: string;
  is_approved: boolean;
}
