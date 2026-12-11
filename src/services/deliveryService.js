import { requireSupabase } from '../database/supabaseClient';

export async function fetchCampusDeliverySettings(campusId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('admin_settings')
    .select('*')
    .eq('campus_id', campusId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data || { base_delivery_fee: 20, distance_surcharge: 0, platform_fee_percent: 0 };
}

export async function fetchAvailablePartnerCount(campusId) {
  const client = requireSupabase();
  const { count, error } = await client
    .from('delivery_partners')
    .select('*', { count: 'exact', head: true })
    .eq('campus_id', campusId)
    .eq('approval_status', 'approved')
    .eq('availability_status', 'available');

  if (error) throw new Error(error.message);
  return count || 0;
}

export async function createDeliveryRequest({
  platform,
  orderReference,
  packageDescription,
  pickupPoint,
  hostelCategory,
  hostelName,
  buildingNumber,
  roomNumber,
  contactPhone,
  deliveryInstructions,
}) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('create_delivery_request_with_dispatch', {
    p_platform: platform,
    p_order_reference: orderReference.trim(),
    p_package_description: packageDescription.trim(),
    p_pickup_point: pickupPoint,
    p_hostel_name: hostelName.trim(),
    p_building_number: buildingNumber.trim(),
    p_room_number: roomNumber.trim(),
    p_contact_phone: contactPhone.trim(),
    p_delivery_instructions: deliveryInstructions?.trim() || '',
    p_hostel_category: hostelCategory || '',
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchMyDeliveryRequests(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_requests')
    .select(
      `*,
      partner:profiles!delivery_requests_partner_id_fkey(id, full_name, phone, hostel_name, avatar_url)`
    )
    .eq('requester_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchDeliveryRequestById(requestId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_requests')
    .select(
      `*,
      requester:profiles!delivery_requests_requester_id_fkey(id, full_name, phone, hostel_name, avatar_url),
      partner:profiles!delivery_requests_partner_id_fkey(id, full_name, phone, hostel_name, avatar_url)`
    )
    .eq('id', requestId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPartnerProfile(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_partners')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function registerAsDeliveryPartner({
  userId,
  campusId,
  transportMode,
  preferredZones,
  studentIdReference,
  motivationNote,
}) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_partners')
    .insert({
      user_id: userId,
      campus_id: campusId,
      transport_mode: transportMode,
      preferred_zones: preferredZones,
      student_id_reference: studentIdReference.trim(),
      motivation_note: motivationNote?.trim() || '',
      approval_status: 'pending',
      availability_status: 'offline',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updatePartnerAvailability(userId, availabilityStatus) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_partners')
    .update({ availability_status: availabilityStatus })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchOpenCampusRequests(campusId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_requests')
    .select(
      `*,
      requester:profiles!delivery_requests_requester_id_fkey(id, full_name, hostel_name, avatar_url)`
    )
    .eq('campus_id', campusId)
    .in('status', ['Pending', 'Searching for Partner'])
    .is('partner_id', null)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchPartnerAssignedDeliveries(partnerUserId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_requests')
    .select(
      `*,
      requester:profiles!delivery_requests_requester_id_fkey(id, full_name, phone, hostel_name, avatar_url)`
    )
    .eq('partner_id', partnerUserId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function acceptDeliveryRequest(requestId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('accept_delivery_request', {
    p_request_id: requestId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function rejectDeliveryRequest(requestId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('reject_delivery_request', {
    p_request_id: requestId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function updateDeliveryProgress(requestId, newStatus) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('update_delivery_status_by_partner', {
    p_request_id: requestId,
    p_new_status: newStatus,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function confirmDeliveryCompletion(requestId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('confirm_delivery_completion', {
    p_request_id: requestId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function cancelDeliveryRequest(requestId, reason = '') {
  const client = requireSupabase();
  const { data, error } = await client.rpc('cancel_delivery_request', {
    p_request_id: requestId,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPartnerTransactions(partnerUserId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delivery_transactions')
    .select(
      `*,
      delivery:delivery_requests(id, platform, pickup_point, hostel_name, room_number, delivered_at)`
    )
    .eq('partner_id', partnerUserId)
    .eq('status', 'verified')
    .order('verified_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export function computeEarningsBreakdown(transactions = []) {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfDay - 6 * 24 * 60 * 60 * 1000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  let daily = 0;
  let weekly = 0;
  let monthly = 0;
  let total = 0;

  for (const tx of transactions) {
    const amount = Number(tx.partner_payout || 0);
    const ts = new Date(tx.verified_at || tx.created_at).getTime();
    total += amount;
    if (ts >= startOfDay) daily += amount;
    if (ts >= startOfWeek) weekly += amount;
    if (ts >= startOfMonth) monthly += amount;
  }

  return {
    totalDeliveries: transactions.length,
    dailyEarnings: daily,
    weeklyEarnings: weekly,
    monthlyEarnings: monthly,
    totalEarnings: total,
  };
}
