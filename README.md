# Campus Connect — By Students, For Students

Campus Connect is a student-powered web platform designed for college campuses and hostels, combining:

1. **Campus Marketplace** — Verified student-to-student buying and selling across Academic, Electronics, Hostel, and Lifestyle categories.
2. **Digital Study Resources** — Copyright-safe repository for self-created notes, study guides, revision sheets, project templates, and practice questions.
3. **Campus Delivery Partner Network** — Last-mile hostel package delivery from the campus main gate to hostel rooms, starting at an admin-configurable ₹20 fee.

---

## Tech Stack

- **Frontend:** React.js (Vite + React Router)
- **Styling:** Tailwind CSS v4 + CSS3
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, RPC functions, Realtime)
- **Authentication:** Supabase Auth (email verification, password recovery, role-based access)
- **Storage:** Supabase Storage (`avatars`, `product-images`, `study-resources`)
- **Icons & Motion:** Lucide React, Framer Motion
- **Testing:** Vitest

---

## Project Structure

```text
├── .env.example
├── supabase/
│   ├── config.toml         # Supabase CLI local/auth/storage configuration
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   ├── schema.sql          # 11 PostgreSQL tables (profiles, campuses, products, resources, etc.), RLS, RPCs & Storage
│   └── seed.sql            # Initial campuses & ₹20 default delivery fee settings
├── src/
│   ├── assets/             # Brand SVG assets
│   ├── components/         # Reusable UI, layout, marketplace, resources & delivery components
│   ├── context/            # AuthContext, NotificationContext, ToastContext
│   ├── database/           # Supabase client & Storage upload helpers
│   ├── hooks/              # Custom React hooks (useDebounce, useDocumentTitle)
│   ├── pages/              # 20+ application pages (Landing, Auth, Dashboard, Marketplace, Resources, Delivery, Admin)
│   ├── services/           # Data & RPC service layer per domain
│   ├── styles/             # Tailwind theme & global styles
│   └── utils/              # Constants, currency/date formatters, form validators
└── tests/                  # Automated unit tests
```

---

## Installation Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate sample campuses and default ₹20 delivery fee settings.
4. In **Authentication -> Providers -> Email**, keep **Confirm email** enabled so students must verify their email before accessing campus services.
5. Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Promote Your First Campus Admin

Register your admin account through `/register`, verify the email, and run this query once in the Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin', verification_status = 'verified', email_verified = TRUE
WHERE email = 'your-admin-email@college.edu';
```

### 4. Run Locally

**Option A — Vite Dev Server (Recommended during development):**
```bash
npm run dev
```

**Option B — VS Code Live Server (Port 5500):**
1. Ensure the production bundle exists (`npm run build`, already built in `dist/`).
2. Right-click `index.html` (or `dist/index.html`) in VS Code and click **Open with Live Server**.
3. The app automatically uses hash routing (`#/...`) and loads the compiled bundle from `./dist/assets/` so it renders cleanly without a blank white screen.

### 5. Run Tests & Production Build

```bash
npm test
npm run build
npm run lint
```

---

## Deployment Instructions

### Vercel (Recommended Full-Stack Hosting)
1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings -> Environment Variables**.
4. `vercel.json` is already included for React Router SPA rewrites. Deploy!

### Netlify
1. Connect your GitHub repository in [Netlify](https://app.netlify.com).
2. Build command: `npm run build` | Publish directory: `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Site Configuration -> Environment Variables**.
4. Add a `_redirects` rule (`/* /index.html 200`) in `public/_redirects` if needed.

### GitHub Pages (Static Frontend Demo)
1. Set `VITE_BASE_PATH=/your-repo-name/` in your build environment.
2. Build with `npm run build` and publish `dist/` via `gh-pages` or GitHub Actions.

---

## GitHub Setup Guide

```bash
git init
git add .
git commit -m "feat: initial Campus Connect platform"
git branch -M main
git remote add origin https://github.com/<your-username>/campus-connect.git
git push -u origin main
```

Never commit your `.env` file (ensure `.env` stays ignored in `.gitignore`).
