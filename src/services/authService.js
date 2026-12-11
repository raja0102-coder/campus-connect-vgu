import { requireSupabase } from '../database/supabaseClient';
import { uploadFileToBucket } from '../database/storage';
import { sortCampusesVguFirst } from '../utils/hostels';

export async function fetchCampuses() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('campuses')
    .select('*')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return sortCampusesVguFirst(data || []);
}

export async function registerStudent({
  email,
  password,
  fullName,
  collegeName,
  courseBranch,
  semester,
  hostelCategory,
  hostelName,
  buildingNumber,
  roomNumber,
  phone,
  avatarFile,
}) {
  const client = requireSupabase();

  const { data: authData, error: signUpError } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
      data: {
        full_name: fullName.trim(),
        college_name: collegeName.trim(),
        course_branch: courseBranch.trim(),
        semester,
        hostel_category: hostelCategory || '',
        hostel_name: hostelName.trim(),
        building_number: buildingNumber?.trim() || '',
        room_number: roomNumber?.trim() || '',
        phone: phone?.trim() || '',
      },
    },
  });

  if (signUpError) throw new Error(signUpError.message);

  if (authData.user && authData.session && avatarFile) {
    try {
      const { publicUrl } = await uploadFileToBucket({
        bucket: 'avatars',
        userId: authData.user.id,
        file: avatarFile,
        folder: 'profile',
      });
      await client
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', authData.user.id);
    } catch {
      // Avatar upload failure shouldn't invalidate registration; student can upload in Profile
    }
  }

  return {
    user: authData.user,
    session: authData.session,
    needsEmailVerification: !authData.session,
  };
}

export async function loginStudent({ email, password }) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function logoutStudent() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function sendPasswordRecoveryEmail(email) {
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(error.message);
}

export async function updatePassword(newPassword) {
  const client = requireSupabase();
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function resendVerificationEmail(email) {
  const client = requireSupabase();
  const { error } = await client.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });
  if (error) throw new Error(error.message);
}

export async function fetchUserProfile(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('*, campus:campuses(*)')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateStudentProfile(userId, updates, avatarFile = null) {
  const client = requireSupabase();
  const payload = { ...updates };

  if (avatarFile) {
    const { publicUrl } = await uploadFileToBucket({
      bucket: 'avatars',
      userId,
      file: avatarFile,
      folder: 'profile',
    });
    payload.avatar_url = publicUrl;
  }

  const { data, error } = await client
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*, campus:campuses(*)')
    .single();

  if (error) throw new Error(error.message);
  return data;
}
