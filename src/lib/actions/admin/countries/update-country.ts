// lib/actions/admin/countries/update-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { countrySchema, type CountryFormData } from '@/lib/validations/country';

export async function updateCountry(id: string, data: CountryFormData) {
  if (!id) {
    return {
      success: false,
      error: 'Country ID is required',
    };
  }

  // Validate data
  const validated = countrySchema.safeParse(data);
  
  if (!validated.success) {
    // ✅ FIX: Use validated.error.issues[0].message instead of errors
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Validation failed',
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

    // Update country
    const { data: updated, error } = await supabase
      .from('countries')
      .update({
        code: validated.data.code,
        name: validated.data.name,
        flag: validated.data.flag || '🌍',
        region: validated.data.region,
        is_active: validated.data.is_active,
        is_popular: validated.data.is_popular,
        is_supported: validated.data.is_supported,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating country:', error);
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
      data: updated,
      error: null,
    };

  } catch (error) {
    console.error('Unexpected error updating country:', error);
    return {
      success: false,
      error: 'Failed to update country',
    };
  }
}