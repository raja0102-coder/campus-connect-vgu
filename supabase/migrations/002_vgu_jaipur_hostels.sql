-- ============================================================================
-- MIGRATION 002: VGU JAIPUR CAMPUS & DYNAMIC BOYS/GIRLS HOSTEL SELECTION
-- Run this if upgrading an existing Supabase instance from 001_initial_schema.
-- ============================================================================

ALTER TABLE public.campuses
  ADD COLUMN IF NOT EXISTS boys_hostels TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS girls_hostels TEXT[] DEFAULT '{}';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hostel_category TEXT DEFAULT '';

ALTER TABLE public.delivery_requests
  ADD COLUMN IF NOT EXISTS hostel_category TEXT DEFAULT '';

INSERT INTO public.campuses (
  name,
  short_code,
  city,
  state,
  allowed_email_domains,
  boys_hostels,
  girls_hostels,
  hostels,
  pickup_points
)
VALUES (
  'Vivekananda Global University (VGU), Jaipur',
  'VGU',
  'Jaipur',
  'Rajasthan',
  ARRAY['vgu.ac.in', 'student.vgu.ac.in'],
  ARRAY['Singar One Hostel', 'Singar Two Hostel', 'Narayana Hostel', 'Naraina Boys Hostel'],
  ARRAY['Soni Devi Girls Hostel', 'Gargi One Girls Hostel', 'Gargi Two Girls Hostel'],
  ARRAY[
    'Singar One Hostel',
    'Singar Two Hostel',
    'Narayana Hostel',
    'Naraina Boys Hostel',
    'Soni Devi Girls Hostel',
    'Gargi One Girls Hostel',
    'Gargi Two Girls Hostel'
  ],
  ARRAY['VGU Main Gate', 'Gate No. 2 (Academic Gate)', 'Hostel Entry Gate', 'Campus Parcel Counter']
)
ON CONFLICT (short_code) DO UPDATE SET
  name = EXCLUDED.name,
  city = EXCLUDED.city,
  state = EXCLUDED.state,
  allowed_email_domains = EXCLUDED.allowed_email_domains,
  boys_hostels = EXCLUDED.boys_hostels,
  girls_hostels = EXCLUDED.girls_hostels,
  hostels = EXCLUDED.hostels,
  pickup_points = EXCLUDED.pickup_points;

INSERT INTO public.admin_settings (campus_id, base_delivery_fee, distance_surcharge, platform_fee_percent, require_manual_verification)
SELECT id, 20.00, 0.00, 0.00, TRUE
FROM public.campuses
WHERE short_code = 'VGU'
ON CONFLICT (campus_id) DO NOTHING;
