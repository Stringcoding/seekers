// lib/actions/admin/countries/update-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateCountry(
  id: string,
  data: {
    code?: string;
    name?: string;
    flag?: string;
    region?: string;
    is_active?: boolean;
    is_popular?: boolean;
    is_supported?: boolean;
  }
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('countries')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to update country: ${error.message}`);
  }

  revalidatePath('/admin/countries');
  revalidatePath('/');
  revalidatePath('/jobs');
}