-- ============================================================================
-- CAMPUS CONNECT — SUPABASE POSTGRESQL SCHEMA, RLS, FUNCTIONS & STORAGE
-- By Students, For Students.
-- Tables: profiles, campuses, products, product_inquiries, resources,
--         delivery_partners, delivery_requests, delivery_transactions,
--         notifications, reports, admin_settings
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. CAMPUSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  short_code TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  allowed_email_domains TEXT[] DEFAULT '{}',
  boys_hostels TEXT[] DEFAULT '{}',
  girls_hostels TEXT[] DEFAULT '{}',
  hostels TEXT[] DEFAULT '{}',
  pickup_points TEXT[] DEFAULT ARRAY['Main Gate', 'Hostel Gate', 'Academic Block Gate'],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. PROFILES (Student & Admin Profiles linked to auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  college_name TEXT NOT NULL,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  course_branch TEXT NOT NULL,
  semester TEXT NOT NULL,
  hostel_category TEXT DEFAULT '',
  hostel_name TEXT NOT NULL,
  building_number TEXT DEFAULT '',
  room_number TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  bio TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_campus_id ON public.profiles(campus_id);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON public.profiles(verification_status);

-- ----------------------------------------------------------------------------
-- 3. ADMIN SETTINGS (Campus-level delivery fee & governance configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campus_id UUID UNIQUE REFERENCES public.campuses(id) ON DELETE CASCADE,
  base_delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 20.00 CHECK (base_delivery_fee >= 0),
  distance_surcharge NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (distance_surcharge >= 0),
  platform_fee_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (platform_fee_percent >= 0 AND platform_fee_percent <= 50),
  require_manual_verification BOOLEAN NOT NULL DEFAULT TRUE,
  allow_cross_hostel_delivery BOOLEAN NOT NULL DEFAULT TRUE,
  support_email TEXT NOT NULL DEFAULT 'support@campusconnect.edu',
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS (Campus Marketplace Listings)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Academic', 'Electronics', 'Hostel', 'Lifestyle')),
  subcategory TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('Brand New', 'Like New', 'Gently Used', 'Well Used')),
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10, 2) CHECK (original_price IS NULL OR original_price >= 0),
  hostel_location TEXT NOT NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold', 'removed')),
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  views_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_campus_status ON public.products(campus_id, status);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);

-- ----------------------------------------------------------------------------
-- 5. PRODUCT INQUIRIES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  offer_price NUMERIC(10, 2) CHECK (offer_price IS NULL OR offer_price >= 0),
  seller_reply TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'accepted', 'declined', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_buyer ON public.product_inquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_seller ON public.product_inquiries(seller_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_product ON public.product_inquiries(product_id);

-- ----------------------------------------------------------------------------
-- 6. RESOURCES (Original / Self-Created Digital Study Resources Only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uploader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  semester TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN (
    'Self-Created Notes',
    'Study Guide',
    'Revision Material',
    'Project Template',
    'Practice Questions',
    'Original Educational Resource'
  )),
  description TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  copyright_attested BOOLEAN NOT NULL DEFAULT FALSE CHECK (copyright_attested = TRUE),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'under_review', 'removed')),
  downloads_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resources_uploader ON public.resources(uploader_id);
CREATE INDEX IF NOT EXISTS idx_resources_campus_status ON public.resources(campus_id, status);

-- ----------------------------------------------------------------------------
-- 7. DELIVERY PARTNERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.delivery_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'suspended')),
  availability_status TEXT NOT NULL DEFAULT 'offline' CHECK (availability_status IN ('available', 'busy', 'offline')),
  transport_mode TEXT NOT NULL DEFAULT 'Walking / Cycle' CHECK (transport_mode IN ('Walking', 'Cycle', 'E-Scooter', 'Walking / Cycle')),
  preferred_zones TEXT[] DEFAULT '{}',
  student_id_reference TEXT NOT NULL,
  motivation_note TEXT DEFAULT '',
  total_deliveries INTEGER NOT NULL DEFAULT 0,
  total_earnings NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partners_campus_status ON public.delivery_partners(campus_id, approval_status, availability_status);

-- ----------------------------------------------------------------------------
-- 8. DELIVERY REQUESTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.delivery_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  platform TEXT NOT NULL CHECK (platform IN ('Amazon', 'Flipkart', 'Myntra', 'Meesho', 'Other Online Platform', 'Local Store')),
  order_reference TEXT NOT NULL,
  package_description TEXT NOT NULL,
  pickup_point TEXT NOT NULL,
  hostel_category TEXT DEFAULT '',
  hostel_name TEXT NOT NULL,
  building_number TEXT NOT NULL,
  room_number TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  delivery_instructions TEXT DEFAULT '',
  fee_amount NUMERIC(10, 2) NOT NULL DEFAULT 20.00 CHECK (fee_amount >= 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN (
    'Pending',
    'Searching for Partner',
    'Accepted',
    'Picked Up',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  )),
  rejected_by UUID[] NOT NULL DEFAULT '{}',
  student_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  cancellation_reason TEXT DEFAULT '',
  accepted_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  out_for_delivery_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_requester ON public.delivery_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_delivery_partner ON public.delivery_requests(partner_id);
CREATE INDEX IF NOT EXISTS idx_delivery_campus_status ON public.delivery_requests(campus_id, status);

-- ----------------------------------------------------------------------------
-- 9. DELIVERY TRANSACTIONS (Immutable verified earnings ledger)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.delivery_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_request_id UUID NOT NULL UNIQUE REFERENCES public.delivery_requests(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  gross_fee NUMERIC(10, 2) NOT NULL CHECK (gross_fee >= 0),
  platform_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (platform_fee >= 0),
  partner_payout NUMERIC(10, 2) NOT NULL CHECK (partner_payout >= 0),
  status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'reversed')),
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_partner ON public.delivery_transactions(partner_id, verified_at DESC);

-- ----------------------------------------------------------------------------
-- 10. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'delivery_request',
    'delivery_accepted',
    'delivery_pickup',
    'delivery_out',
    'delivery_completed',
    'delivery_cancelled',
    'marketplace_inquiry',
    'product_status',
    'account_verification',
    'partner_approval',
    'system'
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. REPORTS (Copyright complaints, inappropriate listings, reported users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  campus_id UUID REFERENCES public.campuses(id) ON DELETE SET NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('listing', 'resource', 'user', 'copyright')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  admin_notes TEXT DEFAULT '',
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status, created_at DESC);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated ON public.products;
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_inquiries_updated ON public.product_inquiries;
CREATE TRIGGER trg_inquiries_updated BEFORE UPDATE ON public.product_inquiries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_resources_updated ON public.resources;
CREATE TRIGGER trg_resources_updated BEFORE UPDATE ON public.resources FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_partners_updated ON public.delivery_partners;
CREATE TRIGGER trg_partners_updated BEFORE UPDATE ON public.delivery_partners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS trg_delivery_updated ON public.delivery_requests;
CREATE TRIGGER trg_delivery_updated BEFORE UPDATE ON public.delivery_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Helper role/verification checks (SECURITY DEFINER to avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND NOT is_suspended
  );
$$;

CREATE OR REPLACE FUNCTION public.is_verified_member()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND NOT is_suspended
      AND (
        role = 'admin'
        OR (email_verified = TRUE AND verification_status = 'verified')
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_campus_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT campus_id FROM public.profiles WHERE id = auth.uid();
$$;

-- Auto-create public.profiles row when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_campus_id UUID;
  v_college TEXT;
  v_require_manual BOOLEAN;
  v_verify_status TEXT;
BEGIN
  v_college := COALESCE(NEW.raw_user_meta_data->>'college_name', 'Campus Connect University');

  SELECT id INTO v_campus_id
  FROM public.campuses
  WHERE lower(name) = lower(v_college)
  LIMIT 1;

  IF v_campus_id IS NULL THEN
    INSERT INTO public.campuses (name, short_code, city, state, hostels)
    VALUES (
      v_college,
      upper(substring(regexp_replace(v_college, '[^a-zA-Z0-9]', '', 'g') from 1 for 6)) || '-' || substr(gen_random_uuid()::text, 1, 4),
      'Campus City',
      'India',
      ARRAY['Hostel Block A', 'Hostel Block B', 'Hostel Block C']
    )
    RETURNING id INTO v_campus_id;

    INSERT INTO public.admin_settings (campus_id, base_delivery_fee)
    VALUES (v_campus_id, 20.00)
    ON CONFLICT (campus_id) DO NOTHING;
  END IF;

  SELECT COALESCE(require_manual_verification, TRUE)
  INTO v_require_manual
  FROM public.admin_settings
  WHERE campus_id = v_campus_id;

  v_verify_status := CASE WHEN COALESCE(v_require_manual, TRUE) THEN 'pending' ELSE 'verified' END;

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    college_name,
    campus_id,
    course_branch,
    semester,
    hostel_category,
    hostel_name,
    building_number,
    room_number,
    phone,
    avatar_url,
    email_verified,
    verification_status
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    v_college,
    v_campus_id,
    COALESCE(NEW.raw_user_meta_data->>'course_branch', 'B.Tech'),
    COALESCE(NEW.raw_user_meta_data->>'semester', '1st Semester'),
    COALESCE(NEW.raw_user_meta_data->>'hostel_category', ''),
    COALESCE(NEW.raw_user_meta_data->>'hostel_name', 'Singar One Hostel'),
    COALESCE(NEW.raw_user_meta_data->>'building_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'room_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    NEW.email_confirmed_at IS NOT NULL,
    v_verify_status
  )
  ON CONFLICT (id) DO UPDATE SET
    email_verified = (NEW.email_confirmed_at IS NOT NULL);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.handle_auth_user_email_verified()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.profiles
    SET email_verified = TRUE
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_verified ON auth.users;
CREATE TRIGGER on_auth_user_verified
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_email_verified();

-- ============================================================================
-- SECURE BUSINESS WORKFLOW RPCs
-- ============================================================================

-- 1. Create delivery request + dispatch notifications to available campus partners
CREATE OR REPLACE FUNCTION public.create_delivery_request_with_dispatch(
  p_platform TEXT,
  p_order_reference TEXT,
  p_package_description TEXT,
  p_pickup_point TEXT,
  p_hostel_name TEXT,
  p_building_number TEXT,
  p_room_number TEXT,
  p_contact_phone TEXT,
  p_delivery_instructions TEXT DEFAULT '',
  p_hostel_category TEXT DEFAULT ''
)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.profiles%ROWTYPE;
  v_base_fee NUMERIC(10, 2);
  v_available_count INTEGER;
  v_initial_status TEXT;
  v_request public.delivery_requests%ROWTYPE;
BEGIN
  IF NOT public.is_verified_member() THEN
    RAISE EXCEPTION 'Only verified campus members can create delivery requests.';
  END IF;

  SELECT * INTO v_user FROM public.profiles WHERE id = auth.uid();

  SELECT COALESCE(base_delivery_fee + distance_surcharge, 20.00)
  INTO v_base_fee
  FROM public.admin_settings
  WHERE campus_id = v_user.campus_id;

  IF v_base_fee IS NULL THEN
    v_base_fee := 20.00;
  END IF;

  SELECT COUNT(*) INTO v_available_count
  FROM public.delivery_partners dp
  WHERE dp.campus_id = v_user.campus_id
    AND dp.approval_status = 'approved'
    AND dp.availability_status = 'available'
    AND dp.user_id <> auth.uid();

  v_initial_status := CASE WHEN v_available_count > 0 THEN 'Searching for Partner' ELSE 'Pending' END;

  INSERT INTO public.delivery_requests (
    requester_id,
    campus_id,
    platform,
    order_reference,
    package_description,
    pickup_point,
    hostel_category,
    hostel_name,
    building_number,
    room_number,
    contact_phone,
    delivery_instructions,
    fee_amount,
    status
  )
  VALUES (
    auth.uid(),
    v_user.campus_id,
    p_platform,
    p_order_reference,
    p_package_description,
    p_pickup_point,
    COALESCE(p_hostel_category, ''),
    p_hostel_name,
    p_building_number,
    p_room_number,
    p_contact_phone,
    COALESCE(p_delivery_instructions, ''),
    v_base_fee,
    v_initial_status
  )
  RETURNING * INTO v_request;

  -- Notify eligible available partners on the same campus
  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  SELECT
    dp.user_id,
    'delivery_request',
    'New Campus Delivery Request (' || p_platform || ')',
    'Pickup at ' || p_pickup_point || ' -> ' || p_hostel_name || ' (' || p_building_number || ', Room ' || p_room_number || '). Fee: ₹' || v_base_fee,
    '/partner/dashboard',
    jsonb_build_object('delivery_request_id', v_request.id, 'fee_amount', v_base_fee)
  FROM public.delivery_partners dp
  WHERE dp.campus_id = v_user.campus_id
    AND dp.approval_status = 'approved'
    AND dp.availability_status = 'available'
    AND dp.user_id <> auth.uid();

  RETURN v_request;
END;
$$;

-- 2. Partner accepts a delivery request atomically
CREATE OR REPLACE FUNCTION public.accept_delivery_request(p_request_id UUID)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partner public.delivery_partners%ROWTYPE;
  v_request public.delivery_requests%ROWTYPE;
BEGIN
  IF NOT public.is_verified_member() THEN
    RAISE EXCEPTION 'Only verified campus members can accept deliveries.';
  END IF;

  SELECT * INTO v_partner
  FROM public.delivery_partners
  WHERE user_id = auth.uid() AND approval_status = 'approved';

  IF v_partner.id IS NULL THEN
    RAISE EXCEPTION 'You must be an approved Campus Delivery Partner to accept requests.';
  END IF;

  UPDATE public.delivery_requests
  SET partner_id = auth.uid(),
      status = 'Accepted',
      accepted_at = NOW()
  WHERE id = p_request_id
    AND campus_id = v_partner.campus_id
    AND partner_id IS NULL
    AND requester_id <> auth.uid()
    AND status IN ('Pending', 'Searching for Partner')
  RETURNING * INTO v_request;

  IF v_request.id IS NULL THEN
    RAISE EXCEPTION 'This delivery request is no longer available or already accepted.';
  END IF;

  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  VALUES (
    v_request.requester_id,
    'delivery_accepted',
    'Delivery Partner Assigned',
    'A verified campus partner accepted your ' || v_request.platform || ' delivery from ' || v_request.pickup_point || '.',
    '/delivery/tracking/' || v_request.id,
    jsonb_build_object('delivery_request_id', v_request.id, 'partner_id', auth.uid())
  );

  RETURN v_request;
END;
$$;

-- 3. Partner rejects/declines a specific open request (persisted so it hides for this partner only)
CREATE OR REPLACE FUNCTION public.reject_delivery_request(p_request_id UUID)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partner public.delivery_partners%ROWTYPE;
  v_request public.delivery_requests%ROWTYPE;
BEGIN
  SELECT * INTO v_partner
  FROM public.delivery_partners
  WHERE user_id = auth.uid() AND approval_status = 'approved';

  IF v_partner.id IS NULL THEN
    RAISE EXCEPTION 'Only approved delivery partners can reject delivery requests.';
  END IF;

  UPDATE public.delivery_requests
  SET rejected_by = array_append(rejected_by, auth.uid())
  WHERE id = p_request_id
    AND campus_id = v_partner.campus_id
    AND partner_id IS NULL
    AND status IN ('Pending', 'Searching for Partner')
    AND NOT (auth.uid() = ANY(rejected_by))
  RETURNING * INTO v_request;

  IF v_request.id IS NULL THEN
    SELECT * INTO v_request FROM public.delivery_requests WHERE id = p_request_id;
  END IF;

  RETURN v_request;
END;
$$;

-- 4. Partner updates delivery progress (Picked Up -> Out for Delivery)
CREATE OR REPLACE FUNCTION public.update_delivery_status_by_partner(
  p_request_id UUID,
  p_new_status TEXT
)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.delivery_requests%ROWTYPE;
  v_notif_type TEXT;
  v_notif_title TEXT;
  v_notif_msg TEXT;
BEGIN
  SELECT * INTO v_request
  FROM public.delivery_requests
  WHERE id = p_request_id AND partner_id = auth.uid();

  IF v_request.id IS NULL THEN
    RAISE EXCEPTION 'Delivery request not found or not assigned to you.';
  END IF;

  IF p_new_status = 'Picked Up' AND v_request.status = 'Accepted' THEN
    UPDATE public.delivery_requests
    SET status = 'Picked Up', picked_up_at = NOW()
    WHERE id = p_request_id
    RETURNING * INTO v_request;

    v_notif_type := 'delivery_pickup';
    v_notif_title := 'Package Picked Up';
    v_notif_msg := 'Your ' || v_request.platform || ' package has been collected from ' || v_request.pickup_point || '.';

  ELSIF p_new_status = 'Out for Delivery' AND v_request.status IN ('Accepted', 'Picked Up') THEN
    UPDATE public.delivery_requests
    SET status = 'Out for Delivery',
        picked_up_at = COALESCE(picked_up_at, NOW()),
        out_for_delivery_at = NOW()
    WHERE id = p_request_id
    RETURNING * INTO v_request;

    v_notif_type := 'delivery_out';
    v_notif_title := 'Package Out for Delivery';
    v_notif_msg := 'Your package is on the way to ' || v_request.hostel_name || ' (' || v_request.building_number || ', Room ' || v_request.room_number || '). Confirm once received!';
  ELSE
    RAISE EXCEPTION 'Invalid status transition from % to %.', v_request.status, p_new_status;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  VALUES (
    v_request.requester_id,
    v_notif_type,
    v_notif_title,
    v_notif_msg,
    '/delivery/tracking/' || v_request.id,
    jsonb_build_object('delivery_request_id', v_request.id, 'status', v_request.status)
  );

  RETURN v_request;
END;
$$;

-- 5. Student confirms successful delivery -> records transaction & updates verified earnings
CREATE OR REPLACE FUNCTION public.confirm_delivery_completion(p_request_id UUID)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.delivery_requests%ROWTYPE;
  v_fee_pct NUMERIC(5, 2);
  v_platform_fee NUMERIC(10, 2);
  v_partner_payout NUMERIC(10, 2);
BEGIN
  SELECT * INTO v_request
  FROM public.delivery_requests
  WHERE id = p_request_id AND requester_id = auth.uid();

  IF v_request.id IS NULL THEN
    RAISE EXCEPTION 'Delivery request not found or unauthorized.';
  END IF;

  IF v_request.partner_id IS NULL THEN
    RAISE EXCEPTION 'Cannot confirm delivery before a partner accepts it.';
  END IF;

  IF v_request.status NOT IN ('Picked Up', 'Out for Delivery') THEN
    RAISE EXCEPTION 'Delivery can only be confirmed after package pickup.';
  END IF;

  SELECT COALESCE(platform_fee_percent, 0.00) INTO v_fee_pct
  FROM public.admin_settings
  WHERE campus_id = v_request.campus_id;

  v_platform_fee := ROUND((v_request.fee_amount * COALESCE(v_fee_pct, 0.00)) / 100.0, 2);
  v_partner_payout := GREATEST(v_request.fee_amount - v_platform_fee, 0);

  UPDATE public.delivery_requests
  SET status = 'Delivered',
      student_confirmed = TRUE,
      delivered_at = NOW()
  WHERE id = p_request_id
  RETURNING * INTO v_request;

  INSERT INTO public.delivery_transactions (
    delivery_request_id,
    partner_id,
    requester_id,
    campus_id,
    gross_fee,
    platform_fee,
    partner_payout,
    status
  )
  VALUES (
    v_request.id,
    v_request.partner_id,
    v_request.requester_id,
    v_request.campus_id,
    v_request.fee_amount,
    v_platform_fee,
    v_partner_payout,
    'verified'
  );

  UPDATE public.delivery_partners
  SET total_deliveries = total_deliveries + 1,
      total_earnings = total_earnings + v_partner_payout
  WHERE user_id = v_request.partner_id;

  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  VALUES (
    v_request.partner_id,
    'delivery_completed',
    'Delivery Verified & Earnings Credited',
    'Student confirmed delivery #' || left(v_request.id::text, 8) || '. Verified payout ₹' || v_partner_payout || ' added to your earnings.',
    '/partner/earnings',
    jsonb_build_object('delivery_request_id', v_request.id, 'payout', v_partner_payout)
  );

  RETURN v_request;
END;
$$;

-- 6. Cancel delivery request (by requester before pickup, or by admin)
CREATE OR REPLACE FUNCTION public.cancel_delivery_request(
  p_request_id UUID,
  p_reason TEXT DEFAULT 'Cancelled by requester'
)
RETURNS public.delivery_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.delivery_requests%ROWTYPE;
  v_is_admin BOOLEAN;
BEGIN
  v_is_admin := public.is_admin();

  SELECT * INTO v_request FROM public.delivery_requests WHERE id = p_request_id;
  IF v_request.id IS NULL THEN
    RAISE EXCEPTION 'Delivery request not found.';
  END IF;

  IF NOT v_is_admin AND v_request.requester_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized to cancel this delivery request.';
  END IF;

  IF NOT v_is_admin AND v_request.status IN ('Picked Up', 'Out for Delivery', 'Delivered', 'Cancelled') THEN
    RAISE EXCEPTION 'Cannot cancel a delivery that has already been picked up or completed.';
  END IF;

  UPDATE public.delivery_requests
  SET status = 'Cancelled',
      cancellation_reason = COALESCE(NULLIF(p_reason, ''), 'Cancelled')
  WHERE id = p_request_id
  RETURNING * INTO v_request;

  IF v_request.partner_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      v_request.partner_id,
      'delivery_cancelled',
      'Delivery Request Cancelled',
      'The delivery request for ' || v_request.platform || ' (' || v_request.hostel_name || ') was cancelled.',
      '/delivery/history',
      jsonb_build_object('delivery_request_id', v_request.id)
    );
  END IF;

  RETURN v_request;
END;
$$;

-- 7. Mark product sold + notify inquiring buyers
CREATE OR REPLACE FUNCTION public.mark_product_sold(
  p_product_id UUID,
  p_buyer_id UUID DEFAULT NULL
)
RETURNS public.products
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product public.products%ROWTYPE;
BEGIN
  SELECT * INTO v_product FROM public.products WHERE id = p_product_id;
  IF v_product.id IS NULL THEN
    RAISE EXCEPTION 'Product not found.';
  END IF;

  IF v_product.seller_id <> auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only the seller or an admin can mark this product as sold.';
  END IF;

  UPDATE public.products
  SET status = 'sold',
      buyer_id = p_buyer_id
  WHERE id = p_product_id
  RETURNING * INTO v_product;

  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  SELECT DISTINCT
    pi.buyer_id,
    'product_status',
    'Listing Marked as Sold',
    '"' || v_product.title || '" has been marked as sold.',
    '/marketplace/' || v_product.id,
    jsonb_build_object('product_id', v_product.id)
  FROM public.product_inquiries pi
  WHERE pi.product_id = v_product.id;

  RETURN v_product;
END;
$$;

-- 8. Increment digital resource download count
CREATE OR REPLACE FUNCTION public.increment_resource_download(p_resource_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_verified_member() THEN
    RAISE EXCEPTION 'Only verified campus members can download resources.';
  END IF;

  UPDATE public.resources
  SET downloads_count = downloads_count + 1
  WHERE id = p_resource_id AND status = 'active';
END;
$$;

-- 9. Notification triggers for marketplace inquiries & account/partner approvals
CREATE OR REPLACE FUNCTION public.notify_on_product_inquiry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title TEXT;
  v_buyer_name TEXT;
BEGIN
  SELECT title INTO v_title FROM public.products WHERE id = NEW.product_id;
  SELECT full_name INTO v_buyer_name FROM public.profiles WHERE id = NEW.buyer_id;

  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  VALUES (
    NEW.seller_id,
    'marketplace_inquiry',
    'New Inquiry on "' || COALESCE(v_title, 'your item') || '"',
    COALESCE(v_buyer_name, 'A student') || ' sent an inquiry: "' || left(NEW.message, 80) || '"',
    '/inquiries',
    jsonb_build_object('product_id', NEW.product_id, 'inquiry_id', NEW.id)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_inquiry ON public.product_inquiries;
CREATE TRIGGER trg_notify_inquiry
  AFTER INSERT ON public.product_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_product_inquiry();

CREATE OR REPLACE FUNCTION public.notify_on_inquiry_reply()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status OR OLD.seller_reply IS DISTINCT FROM NEW.seller_reply THEN
    SELECT title INTO v_title FROM public.products WHERE id = NEW.product_id;
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.buyer_id,
      'marketplace_inquiry',
      'Seller Updated Your Inquiry',
      'Your inquiry for "' || COALESCE(v_title, 'item') || '" is now ' || NEW.status || '.',
      '/inquiries',
      jsonb_build_object('product_id', NEW.product_id, 'inquiry_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_inquiry_reply ON public.product_inquiries;
CREATE TRIGGER trg_notify_inquiry_reply
  AFTER UPDATE ON public.product_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_inquiry_reply();

CREATE OR REPLACE FUNCTION public.notify_on_verification_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.verification_status IS DISTINCT FROM NEW.verification_status AND NEW.verification_status IN ('verified', 'rejected') THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.id,
      'account_verification',
      CASE WHEN NEW.verification_status = 'verified' THEN 'Campus Membership Verified' ELSE 'Campus Verification Update' END,
      CASE WHEN NEW.verification_status = 'verified'
        THEN 'Your student account is now verified. Full access to Marketplace, Study Resources, and Delivery Network is unlocked.'
        ELSE 'Your campus verification was not approved. Please review your profile details or contact campus admin.'
      END,
      '/dashboard',
      jsonb_build_object('verification_status', NEW.verification_status)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_verification ON public.profiles;
CREATE TRIGGER trg_notify_verification
  AFTER UPDATE OF verification_status ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_verification_change();

CREATE OR REPLACE FUNCTION public.notify_on_partner_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.approval_status IS DISTINCT FROM NEW.approval_status AND NEW.approval_status IN ('approved', 'suspended') THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.user_id,
      'partner_approval',
      CASE WHEN NEW.approval_status = 'approved' THEN 'Delivery Partner Application Approved' ELSE 'Delivery Partner Status Updated' END,
      CASE WHEN NEW.approval_status = 'approved'
        THEN 'You are now an approved Campus Delivery Partner! Toggle Available in your dashboard to start accepting requests.'
        ELSE 'Your delivery partner status has been suspended. Contact admin for details.'
      END,
      '/partner/dashboard',
      jsonb_build_object('approval_status', NEW.approval_status)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_partner_approval ON public.delivery_partners;
CREATE TRIGGER trg_notify_partner_approval
  AFTER UPDATE OF approval_status ON public.delivery_partners
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_partner_approval();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.campuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Campuses: public read (needed for registration college picker), admin write
CREATE POLICY "campuses_select_all" ON public.campuses FOR SELECT USING (TRUE);
CREATE POLICY "campuses_admin_all" ON public.campuses FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profiles: read own or verified same-campus peers, update own non-privileged fields, admin all
CREATE POLICY "profiles_select_own_or_peers" ON public.profiles
  FOR SELECT USING (
    id = auth.uid()
    OR public.is_admin()
    OR (public.is_verified_member() AND campus_id = public.current_user_campus_id())
  );

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
    AND verification_status = (SELECT verification_status FROM public.profiles WHERE id = auth.uid())
    AND is_suspended = (SELECT is_suspended FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin Settings: verified members can read campus delivery fee; only admin can modify
CREATE POLICY "admin_settings_select" ON public.admin_settings
  FOR SELECT USING (
    public.is_admin()
    OR campus_id = public.current_user_campus_id()
  );

CREATE POLICY "admin_settings_admin_write" ON public.admin_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Products: verified campus members can browse active/sold listings; only seller edits own
CREATE POLICY "products_select" ON public.products
  FOR SELECT USING (
    public.is_admin()
    OR seller_id = auth.uid()
    OR (public.is_verified_member() AND campus_id = public.current_user_campus_id() AND status <> 'removed')
  );

CREATE POLICY "products_insert_own" ON public.products
  FOR INSERT WITH CHECK (
    public.is_verified_member()
    AND seller_id = auth.uid()
    AND campus_id = public.current_user_campus_id()
  );

CREATE POLICY "products_update_own" ON public.products
  FOR UPDATE USING (seller_id = auth.uid() OR public.is_admin())
  WITH CHECK (seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "products_delete_own" ON public.products
  FOR DELETE USING (seller_id = auth.uid() OR public.is_admin());

-- Product Inquiries: buyer & seller only (plus admin)
CREATE POLICY "inquiries_select_participants" ON public.product_inquiries
  FOR SELECT USING (buyer_id = auth.uid() OR seller_id = auth.uid() OR public.is_admin());

CREATE POLICY "inquiries_insert_buyer" ON public.product_inquiries
  FOR INSERT WITH CHECK (
    public.is_verified_member()
    AND buyer_id = auth.uid()
    AND buyer_id <> seller_id
  );

CREATE POLICY "inquiries_update_seller_or_buyer" ON public.product_inquiries
  FOR UPDATE USING (seller_id = auth.uid() OR buyer_id = auth.uid() OR public.is_admin())
  WITH CHECK (seller_id = auth.uid() OR buyer_id = auth.uid() OR public.is_admin());

-- Resources: verified campus members can view active; uploader manages own
CREATE POLICY "resources_select" ON public.resources
  FOR SELECT USING (
    public.is_admin()
    OR uploader_id = auth.uid()
    OR (public.is_verified_member() AND campus_id = public.current_user_campus_id() AND status = 'active')
  );

CREATE POLICY "resources_insert_own" ON public.resources
  FOR INSERT WITH CHECK (
    public.is_verified_member()
    AND uploader_id = auth.uid()
    AND campus_id = public.current_user_campus_id()
    AND copyright_attested = TRUE
  );

CREATE POLICY "resources_update_own" ON public.resources
  FOR UPDATE USING (uploader_id = auth.uid() OR public.is_admin())
  WITH CHECK (uploader_id = auth.uid() OR public.is_admin());

CREATE POLICY "resources_delete_own" ON public.resources
  FOR DELETE USING (uploader_id = auth.uid() OR public.is_admin());

-- Delivery Partners: partner can view/insert own and update availability only; cannot self-approve or alter earnings
CREATE POLICY "partners_select" ON public.delivery_partners
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_admin()
    OR (public.is_verified_member() AND campus_id = public.current_user_campus_id() AND approval_status = 'approved')
  );

CREATE POLICY "partners_insert_own" ON public.delivery_partners
  FOR INSERT WITH CHECK (
    public.is_verified_member()
    AND user_id = auth.uid()
    AND campus_id = public.current_user_campus_id()
    AND approval_status = 'pending'
    AND total_deliveries = 0
    AND total_earnings = 0
  );

CREATE POLICY "partners_update_availability_own" ON public.delivery_partners
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid()
    AND approval_status = (SELECT approval_status FROM public.delivery_partners WHERE user_id = auth.uid())
    AND total_deliveries = (SELECT total_deliveries FROM public.delivery_partners WHERE user_id = auth.uid())
    AND total_earnings = (SELECT total_earnings FROM public.delivery_partners WHERE user_id = auth.uid())
  );

CREATE POLICY "partners_admin_all" ON public.delivery_partners
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Delivery Requests: requester, assigned partner, approved campus partners (open requests), and admin
CREATE POLICY "delivery_requests_select" ON public.delivery_requests
  FOR SELECT USING (
    public.is_admin()
    OR requester_id = auth.uid()
    OR partner_id = auth.uid()
    OR (
      status IN ('Pending', 'Searching for Partner')
      AND campus_id = public.current_user_campus_id()
      AND EXISTS (
        SELECT 1 FROM public.delivery_partners dp
        WHERE dp.user_id = auth.uid() AND dp.approval_status = 'approved'
      )
    )
  );

CREATE POLICY "delivery_requests_admin_all" ON public.delivery_requests
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Delivery Transactions: strictly read-only to partner/requester/admin (written only by confirm_delivery_completion RPC)
CREATE POLICY "transactions_select" ON public.delivery_transactions
  FOR SELECT USING (
    partner_id = auth.uid()
    OR requester_id = auth.uid()
    OR public.is_admin()
  );

-- Notifications: read & mark read for own user; admin can insert system notifications
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "notifications_admin_insert" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

-- Reports: verified users can file reports; reporter sees own; admin manages all
CREATE POLICY "reports_select" ON public.reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin());

CREATE POLICY "reports_insert_own" ON public.reports
  FOR INSERT WITH CHECK (public.is_verified_member() AND reporter_id = auth.uid());

CREATE POLICY "reports_admin_update" ON public.reports
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('study-resources', 'study-resources', TRUE) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "storage_public_read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('avatars', 'product-images', 'study-resources'));

CREATE POLICY "storage_authenticated_upload" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND bucket_id IN ('avatars', 'product-images', 'study-resources')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "storage_owner_delete" ON storage.objects
  FOR DELETE USING (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.product_inquiries;
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.resources;
