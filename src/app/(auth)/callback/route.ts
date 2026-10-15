import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// ============================================================
// OAUTH CALLBACK ROUTE
// ============================================================
//
// Handles the return leg of the OAuth flow for every provider
// configured in Supabase (Google today, LinkedIn OIDC later).
//
// Flow:
//   1. Provider redirects back to Supabase, then to this route
//      with a `?code=...` query parameter (PKCE flow).
//   2. We exchange the code for a Supabase session — this sets
//      the auth cookies via @supabase/ssr.
//   3. We normalize provider-specific metadata into the shape
//      AI Seeker expects (full_name, avatar_url).
//   4. We look up the profile role and route admins to /admin.
//   5. Everyone else lands on the requested destination,
//      defaulting to /dashboard.
//
// SECURITY NOTES
// --------------
//   - We never trust metadata values for authorization.
//     Admin routing reads ONLY `public.profiles.role`, which is
//     controlled by server-side triggers and RLS — not by the
//     OAuth provider's metadata payload (see D5).
//   - We never expose provider error messages directly to the
//     user beyond a generic sign-in failure notice. Raw errors
//     are logged server-side only.
//   - No session tokens are read or decoded manually here. All
//     session handling is delegated to Supabase via cookies.
// ============================================================

// ------------------------------------------------------------
// METADATA NORMALIZATION (D4 — Option B)
// ------------------------------------------------------------
//
// Different OAuth providers populate `user_metadata` with
// different key names:
//
//   Google   -> { full_name, avatar_url, email, ... }
//   LinkedIn -> { name,      picture,    email, ... }
//
// The handle_new_user() DB trigger reads `full_name` and
// `avatar_url` from raw_user_meta_data at INSERT time. Since
// LinkedIn doesn't send those keys, we forward-fill them here
// so the existing profile row shows the user's real name and
// avatar instead of the fallback "New User".
//
// We only update when:
//   - The canonical key is missing OR empty, AND
//   - The alternate key has a non-empty value.
//
// We never overwrite a real value with an empty one.

type UserMetadataLike = {
  full_name?: unknown;
  avatar_url?: unknown;
  name?: unknown;
  picture?: unknown;
};

function pickString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeOAuthMetadata(
  metadata: UserMetadataLike | null | undefined
): { full_name?: string; avatar_url?: string } | null {
  if (!metadata) return null;

  const normalized: { full_name?: string; avatar_url?: string } = {};

  // full_name: prefer existing, else fall back to `name`
  const existingFullName = pickString(metadata.full_name);
  const alternateName = pickString(metadata.name);

  if (!existingFullName && alternateName) {
    normalized.full_name = alternateName;
  }

  // avatar_url: prefer existing, else fall back to `picture`
  const existingAvatar = pickString(metadata.avatar_url);
  const alternatePicture = pickString(metadata.picture);

  if (!existingAvatar && alternatePicture) {
    normalized.avatar_url = alternatePicture;
  }

  return Object.keys(normalized).length > 0 ? normalized : null;
}

// ------------------------------------------------------------
// GET HANDLER
// ------------------------------------------------------------

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  // Surface upstream errors as a generic sign-in failure.
  // The provider/Supabase may append `error` + `error_description`
  // when something goes wrong before reaching us.
  const providerError =
    requestUrl.searchParams.get('error') ||
    requestUrl.searchParams.get('error_description');

  if (providerError && !code) {
    console.error(
      '[auth/callback] Provider returned an error:',
      providerError
    );

    return NextResponse.redirect(
      new URL(
        `/sign-in?error=${encodeURIComponent(
          'Sign-in was cancelled or failed. Please try again.'
        )}`,
        requestUrl.origin
      )
    );
  }

  // Support both `redirect_to` and `redirect` query parameters
  // for maximum compatibility with existing callers.
  const redirectTo =
    requestUrl.searchParams.get('redirect_to') ||
    requestUrl.searchParams.get('redirect') ||
    '/dashboard';

  const supabase = await createClient();

  // ----------------------------------------------------------
  // 1. EXCHANGE CODE FOR SESSION
  // ----------------------------------------------------------

  if (!code) {
    console.error('[auth/callback] Missing authorization code.');

    return NextResponse.redirect(
      new URL(
        `/sign-in?error=${encodeURIComponent(
          'Sign-in could not be completed. Please try again.'
        )}`,
        requestUrl.origin
      )
    );
  }

  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    console.error(
      '[auth/callback] Error exchanging code for session:',
      exchangeError.message
    );

    return NextResponse.redirect(
      new URL(
        `/sign-in?error=${encodeURIComponent(
          'Sign-in could not be completed. Please try again.'
        )}`,
        requestUrl.origin
      )
    );
  }

  // ----------------------------------------------------------
  // 2. LOAD THE AUTHENTICATED USER
  // ----------------------------------------------------------

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error(
      '[auth/callback] Could not load authenticated user:',
      userError?.message
    );

    return NextResponse.redirect(
      new URL(
        `/sign-in?error=${encodeURIComponent(
          'Sign-in could not be completed. Please try again.'
        )}`,
        requestUrl.origin
      )
    );
  }

  // ----------------------------------------------------------
  // 3. NORMALIZE PROVIDER METADATA (D4 — Option B)
  // ----------------------------------------------------------
  //
  // Note: the DB trigger already created the profile row at
  // INSERT time. This step only patches missing name/avatar
  // fields when the provider used non-canonical keys.
  //
  // We scope the update to the authenticated user's own
  // auth.users row via supabase.auth.updateUser(), which is
  // safe and RLS-compliant.

  try {
    const normalized = normalizeOAuthMetadata(
      user.user_metadata as UserMetadataLike
    );

    if (normalized) {
      const { error: updateError } =
        await supabase.auth.updateUser({
          data: normalized,
        });

      if (updateError) {
        // Non-fatal: the user is already authenticated.
        // The profile will simply show the fallback values
        // until they edit it manually.
        console.error(
          '[auth/callback] Metadata normalization failed:',
          updateError.message
        );
      }
    }
  } catch (error) {
    console.error(
      '[auth/callback] Unexpected error during metadata normalization:',
      error
    );
    // Swallow — do not block sign-in for a cosmetic metadata patch.
  }

  // ----------------------------------------------------------
  // 4. ADMIN ROUTING (D5 — verify role source)
  // ----------------------------------------------------------
  //
  // SECURITY:
  //   We read the role EXCLUSIVELY from public.profiles.role.
  //   We do NOT trust user_metadata.role or app_metadata.role
  //   for routing decisions. Metadata is user-editable via
  //   supabase.auth.updateUser(); the profiles table is not.
  //
  //   Even a malicious user who injects { role: 'admin' } into
  //   their metadata at signup cannot get routed to /admin by
  //   this code path.

  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      // Non-fatal — log and continue to default routing.
      console.error(
        '[auth/callback] Error reading profile role:',
        profileError.message
      );
    }

    const role = profile?.role ?? null;

    if (role === 'admin' || role === 'super_admin') {
      return NextResponse.redirect(
        new URL('/admin', requestUrl.origin)
      );
    }
  } catch (error) {
    console.error(
      '[auth/callback] Unexpected error during admin check:',
      error
    );
    // Swallow — default routing below still applies.
  }

  // ----------------------------------------------------------
  // 5. DEFAULT REDIRECT
  // ----------------------------------------------------------

  return NextResponse.redirect(
    new URL(redirectTo, requestUrl.origin)
  );
}
