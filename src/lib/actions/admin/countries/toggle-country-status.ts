// lib/actions/admin/countries/toggle-country-status.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function toggleCountryStatus(id: string, isActive: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('countries')
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to toggle country status: ${error.message}`);
  }

  revalidatePath('/admin/countries');
  revalidatePath('/');
  revalidatePath('/jobs');
}