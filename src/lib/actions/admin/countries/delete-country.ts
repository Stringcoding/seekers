// lib/actions/admin/countries/delete-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteCountry(id: string) {
  const supabase = await createClient();

  // Check if country has jobs
  const { data: jobs, count } = await supabase
    .from('jobs')
    .select('*', { count: 'exact', head: true })
    .contains('countries', [id]);

  if (count && count > 0) {
    throw new Error(`Cannot delete country with ${count} active jobs`);
  }

  const { error } = await supabase
    .from('countries')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete country: ${error.message}`);
  }

  revalidatePath('/admin/countries');
  revalidatePath('/');
  revalidatePath('/jobs');
}