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
  const { country: defaultCountry } = useCountry();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      const profileDataWithDefaults = profileData || {};
      setProfile(profileDataWithDefaults);

      // Calculate profile completion
      const completion = calculateProfileCompletion(profileDataWithDefaults);

      // Get experience years
      const expYears = getExperienceYears(profileDataWithDefaults?.experience_level);

      // Fetch stats
      let statsData: ProfileStats = {
        total_applications: 0,
        total_saved_jobs: 0,
        total_certificates: 0,
        profile_completion: completion,
        experience_years: expYears,
        skills_count: profileDataWithDefaults?.skills?.length || 0,
        languages_count: profileDataWithDefaults?.languages?.length || 0,
      };

      try {
        const { data: rpcData, error: rpcError } = await supabase
          .rpc('get_profile_stats', { p_user_id: user.id });

        if (!rpcError && rpcData && rpcData.length > 0) {
          statsData = {
            ...statsData,
            ...rpcData[0],
            profile_completion: completion,
            experience_years: expYears,
            skills_count: profileDataWithDefaults?.skills?.length || 0,
            languages_count: profileDataWithDefaults?.languages?.length || 0,
          };
        } else {
          // Fallback: manual counts
          const [apps, saved, certs] = await Promise.all([
            supabase.from('applications').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
            supabase.from('saved_jobs').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
            supabase.from('academy_certificates').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          ]);

          statsData.total_applications = apps.count || 0;
          statsData.total_saved_jobs = saved.count || 0;
          statsData.total_certificates = certs.count || 0;
        }
      } catch (statsErr) {
        console.warn('Failed to fetch stats:', statsErr);
        // Keep default stats
      }

      setStats(statsData);

    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError(err.message || 'Failed to load profile');
      addError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase, addError]);

  const updateProfile = useCallback(async (data: Partial<ProfileFormData>): Promise<boolean> => {
    if (!user) {
      addError('You must be logged in to update your profile');
      return false;
    }

    setIsSaving(true);
    setError(null);

    try {
      const payload = {
        id: user.id,
        ...data,
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await supabase
        .from('profiles')
        .upsert(payload);

      if (updateError) throw updateError;

      // Refresh profile data
      await fetchProfile();
      addSuccess('Profile updated successfully! 🎉');
      return true;

    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
      addError(err.message || 'Failed to update profile');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [user, supabase, fetchProfile, addError, addSuccess]);

  const updateAvatar = useCallback(async (file: File): Promise<string | null> => {
    if (!user) {
      addError('You must be logged in to update your avatar');
      return null;
    }

    setIsSaving(true);

    try {
      // Validate file
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        addError('Please upload a valid image (JPEG, PNG, WebP, or GIF)');
        return null;
      }

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        addError('Image must be less than 5MB');
        return null;
      }

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('user-avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('user-avatars')
        .getPublicUrl(filePath);

      const avatarUrl = urlData.publicUrl;

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      // Refresh profile
      await fetchProfile();
      addSuccess('Profile photo updated successfully!');

      return avatarUrl;

    } catch (err: any) {
      console.error('Error uploading avatar:', err);
      addError(err.message || 'Failed to upload avatar');
      return null;
    } finally {
      setIsSaving(false);
    }
  }, [user, supabase, fetchProfile, addError, addSuccess]);

  const refresh = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  // Initial fetch
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    stats,
    isLoading,
    isSaving,
    error,
    fetchProfile,
    updateProfile,
    updateAvatar,
    refresh,
  };
}