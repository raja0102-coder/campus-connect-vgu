-- ============================================================================
-- CAMPUS CONNECT — INITIAL CAMPUS SEED DATA
-- Vivekananda Global University (VGU), Jaipur is the primary supported campus.
-- Run this after supabase/schema.sql in your Supabase SQL Editor.
-- ============================================================================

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
VALUES
  (
    'Vivekananda Global University (VGU), Jaipur',
    'VGU',
    'Jaipur',
    'Rajasthan',
    ARRAY['vgu.ac.in', 'student.vgu.ac.in'],
    ARRAY[
      'Singar One Hostel',
      'Singar Two Hostel',
      'Narayana Hostel',
      'Naraina Boys Hostel'
    ],
    ARRAY[
      'Soni Devi Girls Hostel',
      'Gargi One Girls Hostel',
      'Gargi Two Girls Hostel'
    ],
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
  ),
  (
    'National Institute of Technology Delhi',
    'NITD',
    'New Delhi',
    'Delhi',
    ARRAY['nitdelhi.ac.in'],
    ARRAY['Dhauladhar Hostel', 'Yamuna Hostel'],
    ARRAY['Narmada Hostel', 'Kaveri Hostel'],
    ARRAY['Dhauladhar Hostel', 'Yamuna Hostel', 'Narmada Hostel', 'Kaveri Hostel'],
    ARRAY['Main Gate', 'Academic Block Gate', 'Hostel Zone Gate']
  ),
  (
    'Indian Institute of Technology Bombay',
    'IITB',
    'Mumbai',
    'Maharashtra',
    ARRAY['iitb.ac.in'],
    ARRAY['Hostel 1', 'Hostel 2', 'Hostel 16'],
    ARRAY['Hostel 10', 'Hostel 15'],
    ARRAY['Hostel 1', 'Hostel 2', 'Hostel 10', 'Hostel 15', 'Hostel 16'],
    ARRAY['Main Gate', 'Y-Point Gate', 'Hostel 15 Junction']
  ),
  (
    'Vellore Institute of Technology',
    'VIT',
    'Vellore',
    'Tamil Nadu',
    ARRAY['vitstudent.ac.in', 'vit.ac.in'],
    ARRAY['Men''s Hostel Block A', 'Men''s Hostel Block Q'],
    ARRAY['Ladies Hostel Block E', 'Ladies Hostel Block G'],
    ARRAY['Men''s Hostel Block A', 'Men''s Hostel Block Q', 'Ladies Hostel Block E', 'Ladies Hostel Block G'],
    ARRAY['Main Gate', 'Gate 2 (AllMart)', 'SJT Gate']
  ),
  (
    'Delhi Technological University',
    'DTU',
    'New Delhi',
    'Delhi',
    ARRAY['dtu.ac.in'],
    ARRAY['Aryabhatta Hostel', 'Ramanujan Hostel', 'VVS Hostel'],
    ARRAY['Type-II Girls Hostel'],
    ARRAY['Aryabhatta Hostel', 'Ramanujan Hostel', 'Type-II Girls Hostel', 'VVS Hostel'],
    ARRAY['Main Gate', 'OAT Gate', 'Hostel Entry Gate']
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

-- Ensure each seeded campus has default delivery fee settings (₹20 starting fee)
INSERT INTO public.admin_settings (campus_id, base_delivery_fee, distance_surcharge, platform_fee_percent, require_manual_verification)
SELECT id, 20.00, 0.00, 0.00, TRUE
FROM public.campuses
ON CONFLICT (campus_id) DO NOTHING;

-- To promote a registered student user to Campus Admin, run:
-- UPDATE public.profiles
-- SET role = 'admin', verification_status = 'verified', email_verified = TRUE
-- WHERE email = 'your-admin-email@college.edu';
