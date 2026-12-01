import { createClient } from '@supabase/supabase-js';

const RAW_SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_URL = RAW_SUPABASE_URL
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
export const STORAGE_BUCKET = (process.env.SUPABASE_BUCKET || 'ikn-uploads').trim();
export const STORE_TABLE = 'ikn_store';

export const isSupabaseEnabled = () => Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

export const supabase = isSupabaseEnabled()
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null;

let bucketReady = false;

/**
 * Ensures the public Supabase Storage bucket exists so uploaded images
 * get permanent CDN URLs and never disappear on server restarts.
 */
export async function ensureStorageBucket() {
  if (!supabase || bucketReady) return true;

  try {
    const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
    if (listErr) {
      console.error('Supabase listBuckets error:', listErr.message);
      return false;
    }

    const exists = (buckets || []).some((b) => b.name === STORAGE_BUCKET);
    if (!exists) {
      const { error: createErr } = await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true,
        fileSizeLimit: 26214400 // 25MB
      });
      if (createErr && !createErr.message?.toLowerCase().includes('already exists')) {
        console.error('Supabase createBucket error:', createErr.message);
        return false;
      }
      console.log(`Created public Supabase Storage bucket "${STORAGE_BUCKET}".`);
    }

    bucketReady = true;
    return true;
  } catch (err) {
    console.error('Failed to ensure Supabase storage bucket:', err.message);
    return false;
  }
}

/**
 * Uploads an image buffer to Supabase Storage and returns its permanent public URL.
 */
export async function uploadToSupabaseStorage(buffer, filename, contentType = 'image/jpeg') {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  await ensureStorageBucket();

  const objectPath = `media/${filename}`;
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, buffer, {
      contentType,
      cacheControl: '31536000',
      upsert: false
    });

  if (error) {
    throw new Error(`Supabase storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}
