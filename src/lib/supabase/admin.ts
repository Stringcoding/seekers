// src/lib/supabase/admin.ts

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// =============================================
// ENVIRONMENT VARIABLES
// =============================================

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// =============================================
// VALIDATE ENVIRONMENT VARIABLES
// =============================================

if (!supabaseUrl) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL environment variable'
  );
}

if (!supabaseServiceRoleKey) {
  throw new Error(
    'Missing SUPABASE_SERVICE_ROLE_KEY environment variable'
  );
}

// =============================================
// SUPABASE ADMIN CLIENT
// =============================================
//
// IMPORTANT:
// This client uses the Supabase SERVICE ROLE key.
//
// NEVER expose this client or the service role key
// to browser/client components.
//
// This file should only be imported from server-side
// code such as:
// - API routes
// - Server Actions
// - Server Components
// - Webhooks
// =============================================

const supabaseAdmin = createSupabaseClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

// =============================================
// DEFAULT ADMIN CLIENT
// =============================================

export default supabaseAdmin;

// =============================================
// NAMED EXPORT
// =============================================
//
// Allows:
// import { supabaseAdmin } from '@/lib/supabase/admin';
// =============================================

export { supabaseAdmin };

// =============================================
// CREATE CLIENT COMPATIBILITY EXPORT
// =============================================
//
// This keeps compatibility with existing code such as:
//
// import { createClient } from '@/lib/supabase/admin';
//
// The imported Supabase function is renamed to
// createSupabaseClient above, so there is no duplicate
// createClient declaration.
// =============================================

export const createClient = () => supabaseAdmin;