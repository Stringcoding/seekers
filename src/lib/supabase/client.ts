import { createBrowserClient } from '@supabase/ssr';

/**
 * Create a Supabase client for use in the browser
 * This client should only be used in client components
 * 
 * @returns Supabase client instance
 * 
 * @example
 * // In a client component
 * const supabase = createClient();
 * const { data } = await supabase.from('jobs').select('*');
 */
export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
};

export default createClient;