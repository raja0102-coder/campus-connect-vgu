import { requireSupabase } from '../database/supabaseClient';
import { uploadMultipleProductImages } from '../database/storage';

export async function fetchMarketplaceProducts({
  campusId,
  category = 'All',
  search = '',
  sortBy = 'newest',
  includeSold = true,
}) {
  const client = requireSupabase();
  let query = client
    .from('products')
    .select(
      '*, seller:profiles!products_seller_id_fkey(id, full_name, hostel_name, course_branch, semester, avatar_url, verification_status)'
    )
    .neq('status', 'removed');

  if (campusId) {
    query = query.eq('campus_id', campusId);
  }

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }

  if (!includeSold) {
    query = query.eq('status', 'available');
  }

  if (search.trim()) {
    const term = search.trim();
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,subcategory.ilike.%${term}%,hostel_location.ilike.%${term}%`
    );
  }

  if (sortBy === 'price_asc') {
    query = query.order('price', { ascending: true });
  } else if (sortBy === 'price_desc') {
    query = query.order('price', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchProductById(productId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select(
      '*, seller:profiles!products_seller_id_fkey(id, full_name, email, hostel_name, building_number, room_number, course_branch, semester, college_name, avatar_url, verification_status, phone)'
    )
    .eq('id', productId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchMyListings(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*')
    .eq('seller_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function fetchMyPurchases(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select(
      '*, seller:profiles!products_seller_id_fkey(id, full_name, hostel_name, avatar_url)'
    )
    .eq('buyer_id', userId)
    .eq('status', 'sold')
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function createProductListing({
  userId,
  campusId,
  title,
  description,
  category,
  subcategory,
  condition,
  price,
  originalPrice,
  hostelLocation,
  imageFiles,
}) {
  const client = requireSupabase();
  const imageUrls = await uploadMultipleProductImages({
    userId,
    files: imageFiles,
  });

  const { data, error } = await client
    .from('products')
    .insert({
      seller_id: userId,
      campus_id: campusId,
      title: title.trim(),
      description: description.trim(),
      category,
      subcategory,
      condition,
      price: Number(price),
      original_price: originalPrice ? Number(originalPrice) : null,
      hostel_location: hostelLocation.trim(),
      images: imageUrls,
      status: 'available',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateProductListing(productId, userId, updates, newImageFiles = []) {
  const client = requireSupabase();
  let images = updates.images || [];

  if (newImageFiles.length > 0) {
    const uploadedUrls = await uploadMultipleProductImages({
      userId,
      files: newImageFiles,
    });
    images = [...images, ...uploadedUrls].slice(0, 5);
  }

  const { data, error } = await client
    .from('products')
    .update({
      title: updates.title.trim(),
      description: updates.description.trim(),
      category: updates.category,
      subcategory: updates.subcategory,
      condition: updates.condition,
      price: Number(updates.price),
      original_price: updates.originalPrice ? Number(updates.originalPrice) : null,
      hostel_location: updates.hostelLocation.trim(),
      images,
    })
    .eq('id', productId)
    .eq('seller_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProductListing(productId, userId) {
  const client = requireSupabase();
  const { error } = await client
    .from('products')
    .delete()
    .eq('id', productId)
    .eq('seller_id', userId);

  if (error) throw new Error(error.message);
}

export async function markProductAsSold(productId, buyerId = null) {
  const client = requireSupabase();
  const { data, error } = await client.rpc('mark_product_sold', {
    p_product_id: productId,
    p_buyer_id: buyerId,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function sendProductInquiry({ productId, buyerId, sellerId, message, offerPrice }) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('product_inquiries')
    .insert({
      product_id: productId,
      buyer_id: buyerId,
      seller_id: sellerId,
      message: message.trim(),
      offer_price: offerPrice ? Number(offerPrice) : null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserInquiries(userId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('product_inquiries')
    .select(
      `*,
      product:products(id, title, price, images, status),
      buyer:profiles!product_inquiries_buyer_id_fkey(id, full_name, hostel_name, phone, email, avatar_url),
      seller:profiles!product_inquiries_seller_id_fkey(id, full_name, hostel_name, phone, email, avatar_url)`
    )
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function updateInquiryResponse(inquiryId, { sellerReply, status }) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('product_inquiries')
    .update({
      seller_reply: sellerReply?.trim() || '',
      status,
    })
    .eq('id', inquiryId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function submitReport({ reporterId, campusId, targetType, targetId, reason, details }) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('reports')
    .insert({
      reporter_id: reporterId,
      campus_id: campusId,
      target_type: targetType,
      target_id: targetId,
      reason,
      details: details?.trim() || '',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
