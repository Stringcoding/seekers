// lib/actions/admin/countries/add-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function addCountry(data: {
  code: string;
  name: string;
  flag: string;
  region: string;
  is_active: boolean;
  is_popular: boolean;
  is_supported: boolean;
}) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('countries')
    .insert({
      code: data.code.toUpperCase(),
      name: data.name,
      flag: data.flag || '🌍',
      region: data.region,
      is_active: data.is_active,
      is_popular: data.is_popular,
      is_supported: data.is_supported,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

  if (error) {
    throw new Error(`Failed to add country: ${error.message}`);
  }

  revalidatePath('/admin/countries');
  revalidatePath('/');
  revalidatePath('/jobs');
}