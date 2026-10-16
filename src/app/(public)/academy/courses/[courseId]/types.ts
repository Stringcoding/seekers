// src/app/(public)/academy/courses/[courseId]/types.ts
//
// Shared types for the course detail page. Imported by both the
// server component (page.tsx) and the client component
// (course-detail.tsx).

export interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  content: string | null;
  thumbnail_url: string | null;
  cover_image_url: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_duration: number;
  is_free: boolean;
  price: number;
  currency: string;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;

  lessons_count: number;
  enrolled_count: number;
  rating: number;
  reviews_count: number;
  views: number;

  instructor: string | null;
  instructor_avatar: string | null;
  instructor_bio: string | null;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  content: string | null;
  video_url: string | null;
  duration: number;
  order_number: number;
  is_free_preview: boolean;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;

  progress?: {
    is_completed: boolean;
    progress_percentage: number;
    watch_time_seconds: number;
    last_position: number;
  };
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
  lessons: Lesson[];

  progress?: {
    total: number;
    completed: number;
    percentage: number;
  };
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'paused' | 'dropped' | 'expired';
  progress: number;
  current_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  expires_at: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount_paid: number;
}

export interface Review {
  id: string;
  user_id: string;
  course_id: string;
  rating: number;
  title: string | null;
  content: string | null;
  pros: string | null;
  cons: string | null;
  would_recommend: boolean | null;
  created_at: string;

  user?: {
    full_name: string;
    avatar_url: string | null;
  };
}
