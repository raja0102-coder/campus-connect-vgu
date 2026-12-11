import { requireSupabase } from './supabaseClient';

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function uploadFileToBucket({ bucket, userId, file, folder = '' }) {
  const client = requireSupabase();
  const timestamp = Date.now();
  const safeName = sanitizeFileName(file.name);
  const path = folder
    ? `${userId}/${folder}/${timestamp}-${safeName}`
    : `${userId}/${timestamp}-${safeName}`;

  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(error.message || 'File upload failed.');
  }

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return {
    path,
    publicUrl: data.publicUrl,
  };
}

export async function uploadMultipleProductImages({ userId, files }) {
  const uploaded = [];
  for (const file of files) {
    const result = await uploadFileToBucket({
      bucket: 'product-images',
      userId,
      file,
      folder: 'listings',
    });
    uploaded.push(result.publicUrl);
  }
  return uploaded;
}

export async function deleteFileFromBucket(bucket, path) {
  if (!path) return;
  const client = requireSupabase();
  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) {
    throw new Error(error.message || 'Failed to delete file from storage.');
  }
}
