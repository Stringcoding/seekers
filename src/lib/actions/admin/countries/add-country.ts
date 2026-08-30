// lib/actions/admin/countries/add-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { countrySchema, type CountryFormData } from '@/lib/validations/country';

export async function addCountry(data: CountryFormData) {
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
    // Check if country already exists
    const { data: existing, error: checkError } = await supabase
      .from('countries')
      .select('code')
      .eq('code', validated.data.code)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing country:', checkError);
      return {
        success: false,
        error: 'Failed to check if country exists',
      };
    }

    if (existing) {
      return {
        success: false,
        error: `Country with code ${validated.data.code} already exists`,
      };
    }

    // Insert new country
    const { data: inserted, error } = await supabase
      .from('countries')
      .insert({
        code: validated.data.code,
        name: validated.data.name,
        flag: validated.data.flag || '🌍',
        region: validated.data.region,
        is_active: validated.data.is_active,
        is_popular: validated.data.is_popular,
        is_supported: validated.data.is_supported,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding country:', error);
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
      data: inserted,
      error: null,
    };

  } catch (error) {
    console.error('Unexpected error adding country:', error);
    return {
      success: false,
      error: 'Failed to add country',
    };
  }
}