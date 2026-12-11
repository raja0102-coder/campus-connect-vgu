import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ConfigNotice } from '../src/components/common/ConfigNotice';
import { ErrorBoundary } from '../src/components/common/ErrorBoundary';
import { HostelSelector } from '../src/components/common/HostelSelector';
import { AuthProvider } from '../src/context/AuthContext';
import { NotificationProvider } from '../src/context/NotificationContext';
import { ToastProvider } from '../src/context/ToastContext';
import { isSupabaseConfigured, requireSupabase } from '../src/database/supabaseClient';
import { LandingPage } from '../src/pages/LandingPage';
import { LoginPage } from '../src/pages/LoginPage';
import { RegisterPage } from '../src/pages/RegisterPage';
import { computeEarningsBreakdown } from '../src/services/deliveryService';
import { formatCurrency, formatFileSize, getInitials } from '../src/utils/formatters';
import {
  getCampusHostelGroups,
  inferHostelCategory,
  sortCampusesVguFirst,
} from '../src/utils/hostels';
import {
  validateEmail,
  validateImageFiles,
  validatePassword,
  validatePdfFile,
  validatePhone,
  validatePositiveNumber,
} from '../src/utils/validators';

describe('Campus Connect Validators', () => {
  it('validates student email format', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('invalid-email')).toBeTruthy();
    expect(validateEmail('student@nitdelhi.ac.in')).toBeNull();
  });

  it('enforces strong student passwords', () => {
    expect(validatePassword('short')).toBeTruthy();
    expect(validatePassword('onlyletters')).toBeTruthy();
    expect(validatePassword('Campus123')).toBeNull();
  });

  it('validates Indian mobile numbers', () => {
    expect(validatePhone('12345')).toBeTruthy();
    expect(validatePhone('9876543210')).toBeNull();
    expect(validatePhone('+919876543210')).toBeNull();
  });

  it('validates positive numeric prices', () => {
    expect(validatePositiveNumber('', 'Price')).toBeTruthy();
    expect(validatePositiveNumber('-5', 'Price')).toBeTruthy();
    expect(validatePositiveNumber('0', 'Price', false)).toBeTruthy();
    expect(validatePositiveNumber('250', 'Price', false)).toBeNull();
  });

  it('validates PDF and image uploads', () => {
    expect(validatePdfFile(null)).toBeTruthy();
    expect(
      validatePdfFile({ name: 'notes.txt', type: 'text/plain', size: 1024 })
    ).toBeTruthy();
    expect(
      validatePdfFile({ name: 'dsa-notes.pdf', type: 'application/pdf', size: 1024 * 500 })
    ).toBeNull();

    expect(validateImageFiles([])).toBeTruthy();
    expect(
      validateImageFiles([{ name: 'photo.jpg', type: 'image/jpeg', size: 500_000 }])
    ).toBeNull();
  });
});

describe('Campus Connect Formatters & Earnings', () => {
  it('formats INR currency and file sizes cleanly', () => {
    expect(formatCurrency(20)).toContain('20');
    expect(formatFileSize(5120)).toBe('5.0 KB');
    expect(getInitials('Aarav Sharma')).toBe('AS');
  });

  it('calculates daily, weekly, monthly, and total verified partner earnings', () => {
    const now = new Date();
    const txs = [
      { partner_payout: 20, verified_at: now.toISOString() },
      { partner_payout: 20, verified_at: now.toISOString() },
      {
        partner_payout: 20,
        verified_at: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
    const stats = computeEarningsBreakdown(txs);
    expect(stats.totalDeliveries).toBe(3);
    expect(stats.dailyEarnings).toBe(40);
    expect(stats.weeklyEarnings).toBe(60);
    expect(stats.totalEarnings).toBe(60);
  });
});

describe('Campus Connect Page Rendering (No Blank Screen)', () => {
  const wrap = (node) =>
    renderToStaticMarkup(
      <ErrorBoundary>
        <MemoryRouter>
          <ToastProvider>
            <AuthProvider>
              <NotificationProvider>{node}</NotificationProvider>
            </AuthProvider>
          </ToastProvider>
        </MemoryRouter>
      </ErrorBoundary>
    );

  it('renders LandingPage with tagline, hero, services, delivery workflow, and footer', () => {
    const html = wrap(<LandingPage />);
    expect(html).toContain('By Students, For Students.');
    expect(html).toContain('Campus Marketplace');
    expect(html).toContain('Digital Study Resources');
    expect(html).toContain('How Campus Delivery Works');
    expect(html).toContain('Become a Delivery Partner');
  });

  it('renders LoginPage and RegisterPage cleanly without throwing', () => {
    const loginHtml = wrap(<LoginPage />);
    expect(loginHtml).toContain('Sign in to your campus account');

    const regHtml = wrap(<RegisterPage />);
    expect(regHtml).toContain('Create Your Student Account');
  });

  it('checks Supabase configuration state cleanly without faking backend functionality', () => {
    if (isSupabaseConfigured) {
      expect(() => requireSupabase()).not.toThrow();
    } else {
      expect(() => requireSupabase()).toThrow(/Supabase environment variables are not configured/);
    }
    const noticeHtml = wrap(<ConfigNotice />);
    expect(noticeHtml).toContain('VITE_SUPABASE_URL');
    expect(noticeHtml).toContain('VITE_SUPABASE_ANON_KEY');
  });
});

describe('Supabase Schema, RLS & Security Contract', () => {
  const rootDir = process.cwd();
  const schemaSql = fs.readFileSync(path.join(rootDir, 'supabase', 'schema.sql'), 'utf-8');

  it('defines all required tables with Row Level Security enabled', () => {
    const tables = [
      'campuses',
      'profiles',
      'admin_settings',
      'products',
      'product_inquiries',
      'resources',
      'delivery_partners',
      'delivery_requests',
      'delivery_transactions',
      'notifications',
      'reports',
    ];

    for (const table of tables) {
      expect(schemaSql).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
      expect(schemaSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }
  });

  it('defines all workflow RPCs, storage buckets, and realtime publications', () => {
    const rpcs = [
      'create_delivery_request_with_dispatch',
      'accept_delivery_request',
      'reject_delivery_request',
      'update_delivery_status_by_partner',
      'confirm_delivery_completion',
      'cancel_delivery_request',
      'mark_product_sold',
      'increment_resource_download',
    ];
    for (const fn of rpcs) {
      expect(schemaSql).toContain(`CREATE OR REPLACE FUNCTION public.${fn}`);
    }

    expect(schemaSql).toContain("VALUES ('avatars', 'avatars', TRUE)");
    expect(schemaSql).toContain("VALUES ('product-images', 'product-images', TRUE)");
    expect(schemaSql).toContain("VALUES ('study-resources', 'study-resources', TRUE)");
    expect(schemaSql).toContain('ALTER PUBLICATION supabase_realtime ADD TABLE public.products');
    expect(schemaSql).toContain('ALTER PUBLICATION supabase_realtime ADD TABLE public.resources');
    expect(schemaSql).toContain('ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_requests');
  });

  it('seeds VGU Jaipur first with Boys and Girls hostel structure', () => {
    const seedSql = fs.readFileSync(path.join(rootDir, 'supabase', 'seed.sql'), 'utf-8');
    expect(seedSql).toContain('Vivekananda Global University (VGU), Jaipur');
    for (const h of [
      'Singar One Hostel',
      'Singar Two Hostel',
      'Narayana Hostel',
      'Naraina Boys Hostel',
      'Soni Devi Girls Hostel',
      'Gargi One Girls Hostel',
      'Gargi Two Girls Hostel',
    ]) {
      expect(seedSql).toContain(h);
    }

    const sorted = sortCampusesVguFirst([
      { name: 'Delhi Technological University', short_code: 'DTU' },
      { name: 'Vivekananda Global University (VGU), Jaipur', short_code: 'VGU' },
    ]);
    expect(sorted[0].short_code).toBe('VGU');

    const vguCampus = {
      name: 'Vivekananda Global University (VGU), Jaipur',
      short_code: 'VGU',
      boys_hostels: [
        'Singar One Hostel',
        'Singar Two Hostel',
        'Narayana Hostel',
        'Naraina Boys Hostel',
      ],
      girls_hostels: [
        'Soni Devi Girls Hostel',
        'Gargi One Girls Hostel',
        'Gargi Two Girls Hostel',
      ],
    };
    const groups = getCampusHostelGroups(vguCampus);
    expect(groups.boys).toHaveLength(4);
    expect(groups.girls).toHaveLength(3);
    expect(inferHostelCategory(vguCampus, 'Singar One Hostel')).toBe('Boys Hostel');
    expect(inferHostelCategory(vguCampus, 'Gargi One Girls Hostel')).toBe('Girls Hostel');

    const selectorHtml = renderToStaticMarkup(
      <HostelSelector
        campus={vguCampus}
        hostelCategory=""
        hostelName="Singar One Hostel"
        onChange={() => {}}
      />
    );
    expect(selectorHtml).toContain('Boys Hostels');
    expect(selectorHtml).toContain('Girls Hostels');
    expect(selectorHtml).toContain('Naraina Boys Hostel');
    expect(selectorHtml).toContain('Soni Devi Girls Hostel');
  });

  it('never exposes Supabase service_role keys anywhere in src/', () => {
    const srcFiles = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(js|jsx)$/.test(entry.name)) srcFiles.push(full);
      }
    };
    walk(path.join(rootDir, 'src'));

    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/service_role/i);
    }
  });
});
