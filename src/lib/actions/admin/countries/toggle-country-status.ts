// lib/actions/admin/countries/toggle-country-status.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function toggleCountryStatus(id: string, isActive: boolean) {
  if (!id) {
    return {
      success: false,
      error: 'Country ID is required',
    };
  }

  const supabase = await createClient();

  try {
    // Check if country exists
    const { data: existing, error: checkError } = await supabase
      .from('countries')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing country:', checkError);
      return {
        success: false,
        error: 'Failed to check if country exists',
      };
    }

    if (!existing) {
      return {
        success: false,
        error: 'Country not found',
      };
    }

    // Update status
    const { error } = await supabase
      .from('countries')
      .update({
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error toggling country status:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    // Revalidate relevant paths
    revalidatePath('/admin/countries');
    revalidatePath('/');
    revalidatePath('/jobs');
    revalidatePath('/api/countries');

    return {
      success: true,
      error: null,
    };

  } catch (error) {
    console.error('Unexpected error toggling country status:', error);
    return {
      success: false,
      error: 'Failed to toggle country status',
    };
  }
}