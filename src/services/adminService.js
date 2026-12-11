import { requireSupabase } from '../database/supabaseClient';

export async function fetchAdminOverview() {
  const client = requireSupabase();

  const [
    usersRes,
    partnersRes,
    productsRes,
    resourcesRes,
    deliveriesRes,
    reportsRes,
    settingsRes,
    transactionsRes,
  ] = await Promise.all([
    client.from('profiles').select('*, campus:campuses(name)').order('created_at', { ascending: false }),
    client
      .from('delivery_partners')
      .select('*, user:profiles!delivery_partners_user_id_fkey(id, full_name, email, hostel_name, course_branch, verification_status)')
      .order('created_at', { ascending: false }),
    client
      .from('products')
      .select('*, seller:profiles!products_seller_id_fkey(id, full_name, email)')
      .order('created_at', { ascending: false }),
    client
      .from('resources')
      .select('*, uploader:profiles!resources_uploader_id_fkey(id, full_name, email)')
      .order('created_at', { ascending: false }),
    client
      .from('delivery_requests')
      .select(
        `*,
        requester:profiles!delivery_requests_requester_id_fkey(id, full_name, hostel_name),
        partner:profiles!delivery_requests_partner_id_fkey(id, full_name)`
      )
      .order('created_at', { ascending: false }),
    client
      .from('reports')
      .select('*, reporter:profiles!reports_reporter_id_fkey(id, full_name, email)')
      .order('created_at', { ascending: false }),
    client.from('admin_settings').select('*, campus:campuses(id, name, short_code)'),
    client.from('delivery_transactions').select('*').eq('status', 'verified'),
  ]);

  const responses = [
    usersRes,
    partnersRes,
    productsRes,
    resourcesRes,
    deliveriesRes,
    reportsRes,
    settingsRes,
    transactionsRes,
  ];
  for (const r of responses) {
    if (r.error) throw new Error(r.error.message);
  }

  return {
    users: usersRes.data || [],
    partners: partnersRes.data || [],
    products: productsRes.data || [],
    resources: resourcesRes.data || [],
    deliveries: deliveriesRes.data || [],
    reports: reportsRes.data || [],
    settings: settingsRes.data || [],
    transactions: transactionsRes.data || [],
  };
}

export async function adminUpdateUserVerification(userId, verificationStatus) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({ verification_status: verificationStatus })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminToggleUserSuspension(userId, isSuspended) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({ is_suspended: isSuspended })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpdatePartnerApproval(partnerId, approvalStatus, adminUserId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_partners')
    .update({
      approval_status: approvalStatus,
      approved_by: adminUserId,
      approved_at: approvalStatus === 'approved' ? new Date().toISOString() : null,
    })
    .eq('id', partnerId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpdateProductStatus(productId, status) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .update({ status })
    .eq('id', productId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpdateResourceStatus(resourceId, status) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('resources')
    .update({ status })
    .eq('id', resourceId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpdateDeliverySettings(settingId, updates, adminUserId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('admin_settings')
    .update({
      base_delivery_fee: Number(updates.base_delivery_fee),
      distance_surcharge: Number(updates.distance_surcharge),
      platform_fee_percent: Number(updates.platform_fee_percent),
      require_manual_verification: Boolean(updates.require_manual_verification),
      updated_by: adminUserId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', settingId)
    .select('*, campus:campuses(id, name, short_code)')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function adminResolveReport(reportId, { status, adminNotes, adminUserId }) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('reports')
    .update({
      status,
      admin_notes: adminNotes || '',
      reviewed_by: adminUserId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', reportId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}
