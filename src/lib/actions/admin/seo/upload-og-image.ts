'use server';

import { createClient } from '@/lib/supabase/server';

const BUCKET = 'seo-images';
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const ALLOWED_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export interface UploadOgImageResponse {
  success: boolean;
  url?: string;
  path?: string;
  error?: string;
}

/**
 * Sanitize an upload path segment.
 * Turns "/jobs/vetto-senior-software-code-reviewer" into
 * "jobs/vetto-senior-software-code-reviewer".
 * Strips anything that isn't alphanumerics, dash, underscore, slash.
 */
function sanitizeFolder(input: string): string {
  return input
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9\-_/]/g, '')
    .replace(/\/+/g, '/')
    .slice(0, 120) || 'misc';
}

export async function uploadOgImage(
  formData: FormData,
): Promise<UploadOgImageResponse> {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // Admin check
  // ----------------------------------------------------------
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated.' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.is_admin === true;

  if (!isAdmin) {
    return { success: false, error: 'Admin access required.' };
  }

  // ----------------------------------------------------------
  // Read file
  // ----------------------------------------------------------
  const file = formData.get('file') as File | null;
  const folderRaw = (formData.get('folder') as string) || 'misc';

  if (!file) {
    return { success: false, error: 'No file provided.' };
  }

  if (file.size > MAX_BYTES) {
    return {
      success: false,
      error: `File is ${(file.size / 1024 / 1024).toFixed(2)} MB — max is 5 MB.`,
    };
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return {
      success: false,
      error: `Unsupported type "${file.type}". Use JPG, PNG, WebP, or GIF.`,
    };
  }

  // ----------------------------------------------------------
  // Build storage path
  // ----------------------------------------------------------
  const folder = sanitizeFolder(folderRaw);
  const ext = ALLOWED_EXT[file.type];
  const timestamp = Date.now();
  const filename = `${folder}/${timestamp}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  // ----------------------------------------------------------
  // Upload
  // ----------------------------------------------------------
  const arrayBuffer = await file.arrayBuffer();
  const body = new Uint8Array(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filename, body, {
      contentType: file.type,
      upsert: false,
      cacheControl: '31536000', // 1 year
    });

  if (uploadError) {
    console.error('[seo-upload] failed:', uploadError.message);
    return { success: false, error: uploadError.message };
  }

  // ----------------------------------------------------------
  // Get public URL
  // ----------------------------------------------------------
  const { data: urlData } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filename);

  if (!urlData?.publicUrl) {
    return { success: false, error: 'Uploaded but could not resolve URL.' };
  }

  return {
    success: true,
    url: urlData.publicUrl,
    path: filename,
  };
}
