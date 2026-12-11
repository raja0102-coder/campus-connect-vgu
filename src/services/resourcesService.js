import { requireSupabase } from '../database/supabaseClient';
import { uploadFileToBucket } from '../database/storage';

export async function fetchDigitalResources({
  campusId,
  search = '',
  semester = 'All',
  resourceType = 'All',
}) {
  const client = requireSupabase();
  let query = client
    .from('resources')
    .select(
      '*, uploader:profiles!resources_uploader_id_fkey(id, full_name, course_branch, semester, avatar_url)'
    )
    .eq('status', 'active');

  if (campusId) {
    query = query.eq('campus_id', campusId);
  }

  if (semester && semester !== 'All') {
    query = query.eq('semester', semester);
  }

  if (resourceType && resourceType !== 'All') {
    query = query.eq('resource_type', resourceType);
  }

  if (search.trim()) {
    const term = search.trim();
    query = query.or(
      `title.ilike.%${term}%,subject.ilike.%${term}%,description.ilike.%${term}%`
    );
  }

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchMyUploadedResources(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('resources')
    .select('*')
    .eq('uploader_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function uploadDigitalResource({
  userId,
  campusId,
  title,
  subject,
  semester,
  resourceType,
  description,
  file,
  copyrightAttested,
}) {
  if (!copyrightAttested) {
    throw new Error('You must confirm this is original or authorized educational material.');
  }

  const client = requireSupabase();
  const { path, publicUrl } = await uploadFileToBucket({
    bucket: 'study-resources',
    userId,
    file,
    folder: 'pdfs',
  });

  const { data, error } = await client
    .from('resources')
    .insert({
      uploader_id: userId,
      campus_id: campusId,
      title: title.trim(),
      subject: subject.trim(),
      semester,
      resource_type: resourceType,
      description: description.trim(),
      file_url: publicUrl,
      file_path: path,
      file_name: file.name,
      file_size_bytes: file.size,
      copyright_attested: true,
      status: 'active',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteDigitalResource(resourceId, userId) {
  const client = requireSupabase();
  const { error } = await client
    .from('resources')
    .delete()
    .eq('id', resourceId)
    .eq('uploader_id', userId);

  if (error) throw new Error(error.message);
}

export async function recordResourceDownload(resourceId) {
  const client = requireSupabase();
  const { error } = await client.rpc('increment_resource_download', {
    p_resource_id: resourceId,
  });
  if (error) throw new Error(error.message);
}
