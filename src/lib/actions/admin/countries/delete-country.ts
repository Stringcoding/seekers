// lib/actions/admin/countries/delete-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteCountry(id: string) {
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
      .select('id, code, name')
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

    // Check if country has active jobs
    const { count, error: jobError } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .contains('countries', [existing.code]);

    if (jobError) {
      console.error('Error checking jobs for country:', jobError);
      return {
        success: false,
        error: 'Failed to check if country has jobs',
      };
    }

    if (count && count > 0) {
      return {
        success: false,
        error: `Cannot delete "${existing.name}" because it has ${count} active job(s)`,
      };
    }

    // Delete country
    const { error } = await supabase
      .from('countries')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting country:', error);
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
    console.error('Unexpected error deleting country:', error);
    return {
      success: false,
      error: 'Failed to delete country',
    };
  }
}