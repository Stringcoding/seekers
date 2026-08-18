// lib/hooks/use-profile.ts

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { useCountry } from '@/providers/country-provider';
import { Profile, ProfileStats, ProfileFormData } from '@/types/profile';
import { calculateProfileCompletion, getExperienceYears } from '@/lib/utils/profile';

interface UseProfileReturn {
  profile: Profile | null;
  stats: ProfileStats | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<ProfileFormData>) => Promise<boolean>;
  updateAvatar: (file: File) => Promise<string | null>;
  refresh: () => Promise<void>;
}

export function useProfile(): UseProfileReturn {
  const { user } = useAuth();
  const { addError, addSuccess } = useToast();
  const { selectedCountry: defaultCountry } = useCountry();  // ✅ Fixed
  const supabase = createClient();

  // ... rest of the code remains the same
}