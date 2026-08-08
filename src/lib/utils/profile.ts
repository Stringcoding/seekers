// lib/utils/profile.ts

import { Profile } from '@/types/profile';

/**
 * Calculate profile completion percentage
 * Uses consistent fields across dashboard and profile pages
 */
export function calculateProfileCompletion(profile: Partial<Profile> | null): number {
  if (!profile) return 0;

  const fields = [
    profile.full_name,
    profile.username,
    profile.bio,
    profile.country,
    profile.city,
    profile.experience_level,
    profile.current_occupation,
    profile.highest_education,
    profile.linkedin_url || profile.github_url || profile.website_url,
  ];

  const filled = fields.filter(f => f && String(f).trim().length > 0).length;
  const total = fields.length;
  
  return Math.round((filled / total) * 100);
}

/**
 * Get experience years from experience level
 */
export function getExperienceYears(level: string | null): number {
  if (!level) return 0;
  const map: Record<string, number> = {
    entry: 1,
    mid: 3,
    senior: 6,
    lead: 9,
    director: 12,
  };
  return map[level] || 0;
}

/**
 * Get user initials for avatar fallback
 */
export function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Format date for display
 */
export function formatProfileDate(date: string | Date | null | undefined): string {
  if (!date) return 'Recently';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'Recently';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
    }).format(d);
  } catch {
    return 'Recently';
  }
}